import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { DocumentRow } from '../../components/DocumentRow';
import { NameDialog } from '../../components/NameDialog';
import { SelectionFooter } from '../../components/SelectionFooter';
import { selectionHeaderOptions } from '../../components/SelectionHeader';
import { listDocuments, type ScannedDocument } from '../../lib/documents';
import { showFolderOptions } from '../../lib/folderActions';
import { getFolder, renameFolder, type Folder } from '../../lib/folders';
import { useTheme } from '../../lib/theme';
import { useScan } from '../../lib/useScan';
import { useSelection } from '../../lib/useSelection';

export default function FolderScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [folder, setFolder] = useState<Folder | null>(() => getFolder(id));
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);
  const [renaming, setRenaming] = useState(false);
  const { scanning, scan } = useScan(id);
  const selection = useSelection();

  const reload = useCallback(() => {
    setFolder(getFolder(id));
    setDocuments(listDocuments().filter((doc) => doc.folderId === id));
  }, [id]);

  useFocusEffect(reload);

  if (!folder) {
    return (
      <View style={styles.center}>
        <Text style={{ color: theme.muted }}>Esta carpeta ya no existe.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['bottom']}>
      <Stack.Screen
        options={
          selection.isSelecting
            ? selectionHeaderOptions(theme, selection.selected.length, {
                onSelectAll: () => selection.setSelected(documents.map((doc) => doc.id)),
                onCancel: selection.clear,
              })
            : {
                title: folder.name,
                headerRight: () => (
                  <Pressable
                    onPress={() =>
                      showFolderOptions(folder, {
                        onRename: () => setRenaming(true),
                        onDeleted: () => router.back(),
                      })
                    }
                    hitSlop={12}
                    accessibilityRole="button">
                    <Text style={{ color: theme.primary, fontSize: 16 }}>Opciones</Text>
                  </Pressable>
                ),
              }
        }
      />
      <FlatList
        data={documents}
        keyExtractor={(doc) => doc.id}
        contentContainerStyle={documents.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            Esta carpeta está vacía. Escanea aquí o mueve documentos marcando su círculo y
            pulsando «Mover».
          </Text>
        }
        renderItem={({ item }) => (
          <DocumentRow
            doc={item}
            onToggleSelect={() => selection.toggle(item.id)}
            selected={selection.selected.includes(item.id)}
            onPress={() =>
              selection.isSelecting
                ? selection.toggle(item.id)
                : router.push({
                    pathname: '/document/[id]',
                    params: { id: item.id },
                  })
            }
            onLongPress={() => selection.toggle(item.id)}
          />
        )}
      />
      {selection.isSelecting ? (
        <SelectionFooter
          docs={documents.filter((doc) => selection.selected.includes(doc.id))}
          onMoved={() => {
            selection.clear();
            reload();
          }}
        />
      ) : (
        <View style={[styles.footer, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <Button title="Escanear aquí" onPress={scan} loading={scanning} />
        </View>
      )}

      <NameDialog
        visible={renaming}
        title="Renombrar carpeta"
        initialValue={folder.name}
        onCancel={() => setRenaming(false)}
        onConfirm={(name) => {
          renameFolder(folder.id, name);
          setRenaming(false);
          reload();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 12 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: 32 },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
