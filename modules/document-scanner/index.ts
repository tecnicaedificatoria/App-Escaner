import { requireNativeModule } from 'expo';

export type ScanResult = {
  status: 'success' | 'cancel';
  scannedImages: string[];
};

type NativeDocumentScanner = {
  scanDocumentAsync(pageLimit: number | null): Promise<ScanResult>;
  /** Abre el menú de compartir del sistema con uno o varios archivos (URI file://). */
  shareFilesAsync(fileUris: string[], mimeType: string, title: string | null): Promise<void>;
};

/**
 * Módulo nativo propio de Android: escáner (ML Kit) y compartir varios archivos a la vez.
 * En iOS se usa VisionKit vía otra librería.
 */
export default requireNativeModule<NativeDocumentScanner>('DocumentScanner');
