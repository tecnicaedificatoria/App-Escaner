import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { createDocument } from './documents';
import { scanPages } from './scanner';

/** Abre el escáner y guarda el resultado como documento nuevo (en la carpeta indicada, si hay). */
export function useScan(folderId: string | null) {
  const [scanning, setScanning] = useState(false);

  const scan = async () => {
    setScanning(true);
    try {
      const images = await scanPages();
      if (images.length === 0) return;
      const doc = await createDocument(images, folderId);
      router.push({ pathname: '/document/[id]', params: { id: doc.id } });
    } catch (error) {
      Alert.alert('No se pudo escanear', error instanceof Error ? error.message : String(error));
    } finally {
      setScanning(false);
    }
  };

  return { scanning, scan };
}
