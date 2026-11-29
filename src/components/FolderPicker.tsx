import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { createFolder, listFolders, type Folder } from '../lib/folders';
import { useTheme } from '../lib/theme';
import { NameDialog } from './NameDialog';

type Props = {
  visible: boolean;
  /** Carpeta actual del documento, para marcarla. */
  currentFolderId: string | null;
  onSelect: (folderId: string | null) => void;
  onClose: () => void;
};

type Item = { id: string | null; name: string };

/** Hoja para elegir a qué carpeta mover un documento. Permite crear una carpeta nueva al vuelo. */
export function FolderPicker({ visible, currentFolderId, onSelect, onClose }: Props) {
  const theme = useTheme();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [creating, setCreating] = useState(false);

  const items: Item[] = [{ id: null, name: 'Sin carpeta' }, ...folders];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onShow={() => setFolders(listFolders())}
      onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: theme.card }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>Mover a carpeta</Text>
          <Pressable onPress={() => setCreating(true)} hitSlop={8} accessibilityRole="button">
            <Text style={[styles.link, { color: theme.primary }]}>+ Nueva</Text>
          </Pressable>
        </View>
        <FlatList
          data={items}
          keyExtractor={(item) => item.id ?? 'none'}
          renderItem={({ item }) => {
            const selected = item.id === currentFolderId;
            return (
              <Pressable
                onPress={() => onSelect(item.id)}
                style={({ pressed }) => [
                  styles.row,
                  { borderColor: theme.border },
                  pressed && { opacity: 0.6 },
                ]}>
                <Text style={[styles.rowText, { color: theme.text }]} numberOfLines={1}>
                  {item.id === null ? item.name : `📁  ${item.name}`}
                </Text>
                {selected && <Text style={{ color: theme.primary, fontSize: 18 }}>✓</Text>}
              </Pressable>
            );
          }}
        />
      </SafeAreaView>
      <NameDialog
        visible={creating}
        title="Nueva carpeta"
        confirmLabel="Crear"
        onCancel={() => setCreating(false)}
        onConfirm={(name) => {
          const folder = createFolder(name);
          setCreating(false);
          if (folder) onSelect(folder.id);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#00000055' },
  sheet: {
    maxHeight: '70%',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  title: { fontSize: 18, fontWeight: '600' },
  link: { fontSize: 16, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowText: { fontSize: 16, flex: 1 },
});
