import { Alert } from 'react-native';

import { deleteFolder, type Folder } from './folders';

/**
 * Menú de opciones de una carpeta (al mantenerla pulsada o desde su pantalla).
 * `onRename` abre el diálogo de nombre; `onDeleted` se llama tras eliminarla.
 */
export function showFolderOptions(
  folder: Folder,
  { onRename, onDeleted }: { onRename: () => void; onDeleted: () => void },
): void {
  Alert.alert(folder.name, undefined, [
    { text: 'Renombrar', onPress: onRename },
    {
      text: 'Eliminar carpeta',
      style: 'destructive',
      onPress: () =>
        Alert.alert(
          `¿Eliminar «${folder.name}»?`,
          'Los documentos no se borran: pasarán a «Sin carpeta».',
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Eliminar',
              style: 'destructive',
              onPress: () => {
                deleteFolder(folder.id);
                onDeleted();
              },
            },
          ],
        ),
    },
    { text: 'Cancelar', style: 'cancel' },
  ]);
}
