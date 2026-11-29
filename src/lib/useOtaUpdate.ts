import * as Updates from 'expo-updates';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Al abrir la app (y al volver a ella) busca una actualización publicada con EAS Update.
 * Si hay una, la descarga y reinicia la app para aplicarla al momento.
 * Devuelve true mientras se está descargando, para mostrar «Actualizando PDF_CHAGES…».
 */
export function useOtaUpdate(): boolean {
  const [updating, setUpdating] = useState(false);
  const checking = useRef(false);

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;

    const check = async () => {
      if (checking.current) return;
      checking.current = true;
      try {
        const { isAvailable } = await Updates.checkForUpdateAsync();
        if (!isAvailable) return;
        setUpdating(true);
        const { isNew } = await Updates.fetchUpdateAsync();
        if (isNew) await Updates.reloadAsync();
      } catch {
        // Sin conexión o servidor caído: se sigue con la versión actual.
      } finally {
        setUpdating(false);
        checking.current = false;
      }
    };

    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, []);

  return updating;
}
