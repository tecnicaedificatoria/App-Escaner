import { File } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';

import { compressPage } from './images';
import { documentDirectory, pageUri, type ScannedDocument } from './documents';

// Tamaño A4 en puntos (72 ppp).
const A4 = { width: 595, height: 842 };

// Por encima de este tamaño una página se considera sin comprimir.
const LARGE_PAGE_BYTES = 1_500_000;

function safeFileName(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9 _.-]/g, '')
    .trim();
  return cleaned || 'documento';
}

function buildHtml(images: string[]): string {
  const pages = images
    .map((src) => `<div class="page"><img src="data:image/jpeg;base64,${src}" /></div>`)
    .join('');
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8" />
<style>
  @page { size: A4; margin: 0; }
  html, body { margin: 0; padding: 0; }
  .page { width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center;
          page-break-after: always; break-after: page; overflow: hidden; }
  .page:last-child { page-break-after: auto; break-after: auto; }
  img { max-width: 100%; max-height: 100%; object-fit: contain; }
</style></head>
<body>${pages}</body></html>`;
}

/** Genera un PDF (una página A4 por imagen) y devuelve su archivo. */
export async function exportPdf(doc: ScannedDocument): Promise<File> {
  if (doc.pages.length === 0) throw new Error('El documento no tiene páginas.');

  const images: string[] = [];
  for (const page of doc.pages) {
    const file = new File(pageUri(doc, page));
    // Las páginas guardadas por versiones anteriores están a resolución completa: se reducen al vuelo.
    if ((file.info().size ?? 0) > LARGE_PAGE_BYTES) {
      const { base64 } = await compressPage(file.uri, true);
      images.push(base64 ?? (await file.base64()));
    } else {
      images.push(await file.base64());
    }
  }
  const { uri } = await printToFileAsync({
    html: buildHtml(images),
    width: A4.width,
    height: A4.height,
    margins: { top: 0, right: 0, bottom: 0, left: 0 },
  });

  const dir = documentDirectory(doc.id);
  for (const entry of dir.list()) {
    if (entry instanceof File && entry.extension === '.pdf') entry.delete();
  }
  const target = new File(dir, `${safeFileName(doc.name)}.pdf`);
  await new File(uri).move(target);
  return target;
}

/** Genera el PDF y abre el menú de compartir del sistema. */
export async function sharePdf(doc: ScannedDocument): Promise<void> {
  await sharePdfs([doc]);
}

/**
 * Genera el PDF de cada documento y los comparte todos a la vez en un solo menú del sistema.
 * `onProgress(hechos, total)` se llama al terminar cada PDF.
 */
export async function sharePdfs(
  docs: ScannedDocument[],
  onProgress?: (done: number, total: number) => void,
): Promise<void> {
  const withPages = docs.filter((doc) => doc.pages.length > 0);
  if (withPages.length === 0) throw new Error('Los documentos elegidos no tienen páginas.');

  const pdfs: File[] = [];
  for (const doc of withPages) {
    pdfs.push(await exportPdf(doc));
    onProgress?.(pdfs.length, withPages.length);
  }
  const title = withPages.length === 1 ? withPages[0].name : `${withPages.length} documentos`;

  if (Platform.OS === 'android') {
    // Módulo propio: expo-sharing no puede enviar varios archivos en un solo menú.
    const { default: NativeModule } = await import('../../modules/document-scanner');
    await NativeModule.shareFilesAsync(
      pdfs.map((pdf) => pdf.uri),
      'application/pdf',
      title,
    );
    return;
  }

  // iPhone: expo-sharing comparte de uno en uno.
  if (!(await isAvailableAsync())) {
    throw new Error('Compartir no está disponible en este dispositivo.');
  }
  for (const pdf of pdfs) {
    await shareAsync(pdf.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
  }
}
