package expo.modules.documentscanner

import android.app.Activity
import android.content.ClipData
import android.content.Intent
import android.net.Uri
import android.util.Log
import androidx.core.content.FileProvider
import java.io.File
import com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions
import com.google.mlkit.vision.documentscanner.GmsDocumentScanning
import com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Escáner de documentos de Android con Google ML Kit.
 *
 * Abre la pantalla de escaneo de Google Play services (detección de bordes, recorte,
 * filtros y varias páginas) y devuelve las URI de las imágenes JPEG resultantes.
 */
class DocumentScannerModule : Module() {
  private var pendingPromise: Promise? = null

  override fun definition() = ModuleDefinition {
    Name("DocumentScanner")

    AsyncFunction("scanDocumentAsync") { pageLimit: Int?, promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null) {
        promise.reject("ERR_NO_ACTIVITY", "La app no está en primer plano.", null)
        return@AsyncFunction
      }
      if (pendingPromise != null) {
        promise.reject("ERR_BUSY", "Ya hay un escaneo en curso.", null)
        return@AsyncFunction
      }

      pendingPromise = promise
      try {
        val builder = GmsDocumentScannerOptions.Builder()
          .setGalleryImportAllowed(true)
          .setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
          .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL)
        if (pageLimit != null && pageLimit > 0) {
          builder.setPageLimit(pageLimit)
        }

        GmsDocumentScanning.getClient(builder.build())
          .getStartScanIntent(activity)
          .addOnSuccessListener { intentSender ->
            try {
              activity.startIntentSenderForResult(intentSender, REQUEST_CODE, null, 0, 0, 0)
            } catch (error: Throwable) {
              finishWithError("No se pudo abrir el escáner", error)
            }
          }
          .addOnFailureListener { error ->
            finishWithError("No se pudo abrir el escáner", error)
          }
      } catch (error: Throwable) {
        finishWithError("Error al iniciar el escáner", error)
      }
    }

    // Comparte uno o varios archivos a la vez (expo-sharing solo admite uno).
    // Usa el FileProvider que ya declara expo-sharing, que cubre la carpeta privada de la app.
    AsyncFunction("shareFilesAsync") { fileUris: List<String>, mimeType: String, title: String? ->
      val activity = appContext.currentActivity
        ?: throw IllegalStateException("La app no está en primer plano.")
      if (fileUris.isEmpty()) return@AsyncFunction

      val authority = activity.packageName + ".SharingFileProvider"
      val contentUris = ArrayList<Uri>(fileUris.map { uri ->
        val path = Uri.parse(uri).path ?: throw IllegalArgumentException("Ruta no válida: $uri")
        FileProvider.getUriForFile(activity, authority, File(path))
      })

      val intent = Intent(
        if (contentUris.size == 1) Intent.ACTION_SEND else Intent.ACTION_SEND_MULTIPLE
      ).apply {
        type = mimeType
        if (contentUris.size == 1) {
          putExtra(Intent.EXTRA_STREAM, contentUris[0])
        } else {
          putParcelableArrayListExtra(Intent.EXTRA_STREAM, contentUris)
        }
        // ClipData hace que el permiso de lectura llegue a la app elegida en el menú de compartir.
        clipData = ClipData.newUri(activity.contentResolver, "PDF", contentUris[0]).also { clip ->
          contentUris.drop(1).forEach { clip.addItem(ClipData.Item(it)) }
        }
        addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
      }
      activity.startActivity(Intent.createChooser(intent, title))
    }

    OnActivityResult { _, payload ->
      if (payload.requestCode != REQUEST_CODE) return@OnActivityResult
      val promise = pendingPromise ?: return@OnActivityResult
      pendingPromise = null

      if (payload.resultCode != Activity.RESULT_OK) {
        promise.resolve(mapOf("status" to "cancel", "scannedImages" to emptyList<String>()))
        return@OnActivityResult
      }

      val result = GmsDocumentScanningResult.fromActivityResultIntent(payload.data)
      val images = result?.pages?.map { it.imageUri.toString() } ?: emptyList()
      promise.resolve(mapOf("status" to "success", "scannedImages" to images))
    }
  }

  private fun finishWithError(message: String, cause: Throwable?) {
    val promise = pendingPromise ?: return
    pendingPromise = null
    // Incluye las primeras líneas de la traza para poder diagnosticar fallos en el móvil.
    val trace = cause?.let { Log.getStackTraceString(it).lineSequence().take(8).joinToString("\n") }
    Log.e("DocumentScanner", message, cause)
    promise.reject("ERR_SCANNER", if (trace != null) "$message\n\n$trace" else message, cause)
  }

  companion object {
    private const val REQUEST_CODE = 0x5C4E
  }
}
