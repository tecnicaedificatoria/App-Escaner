import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';

/**
 * Selección de varios documentos en una lista.
 * Se entra manteniendo pulsado un documento; el botón «atrás» de Android sale de la selección.
 */
export function useSelection() {
  const [selected, setSelected] = useState<string[]>([]);
  const isSelecting = selected.length > 0;

  const toggle = useCallback((id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }, []);

  const clear = useCallback(() => setSelected([]), []);

  useFocusEffect(
    useCallback(() => {
      if (!isSelecting) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setSelected([]);
        return true;
      });
      return () => sub.remove();
    }, [isSelecting]),
  );

  return { selected, isSelecting, toggle, clear, setSelected };
}
