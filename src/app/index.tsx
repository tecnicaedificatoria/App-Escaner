import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { DocumentRow } from '../components/DocumentRow';
import { FolderRow } from '../components/FolderRow';
import { NameDialog } from '../components/NameDialog';
import { SelectionFooter } from '../components/SelectionFooter';
import { selectionHeaderOptions } from '../components/SelectionHeader';
import { VersionLabel } from '../components/VersionLabel';
import { listDocuments, type ScannedDocument } from '../lib/documents';
import { showFolderOptions } from '../lib/folderActions';
import { createFolder, listFolders, renameFolder, type Folder } from '../lib/folders';
import { normalize } from '../lib/search';
import { useTheme } from '../lib/theme';
import { useScan } from '../lib/useScan';
import { useSelection } from '../lib/useSelection';

type Item =
  | { type: 'header'; key: string; title: string }
  | { type: 'folder'; key: string; folder: Folder; count: number }
  | {
      type: 'document';
      key: string;
      doc: ScannedDocument;
      folderName?: string;
    };

export default function DocumentsScreen() {
  const theme = useTheme();
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [query, setQuery] = useState('');
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [renaming, setRenaming] = useState<Folder | null>(null);
  const { scanning, scan } = useScan(null);
  const selection = useSelection();

  const reload = useCallback(() => {
    setDocuments(listDocuments());
    setFolders(listFolders());
  }, []);

  useFocusEffect(reload);

  const items = useMemo<Item[]>(() => {
    const folderNames = new Map(folders.map((f) => [f.id, f.name]));
    const search = normalize(query);

    // Con búsqueda: documentos de todas las carpetas cuyo nombre coincide.
    if (search) {
      return documents
        .filter((doc) => normalize(doc.name).includes(search))
        .map((doc) => ({
          type: 'document' as const,
          key: doc.id,
          doc,
          folderName: doc.folderId ? folderNames.get(doc.folderId) : undefined,
        }));
    }

    // Sin búsqueda: carpetas arriba y documentos sin carpeta debajo.
    // Un documento cuya carpeta ya no existe se muestra como «sin carpeta».
    const loose = documents.filter((doc) => !doc.folderId || !folderNames.has(doc.folderId));
    const result: Item[] = [];
    if (folders.length > 0) {
      result.push({ type: 'header', key: 'h-folders', title: 'Carpetas' });
      for (const folder of folders) {
        const count = documents.filter((doc) => doc.folderId === folder.id).length;
        result.push({ type: 'folder', key: `f-${folder.id}`, folder, count });
      }
      if (loose.length > 0) result.push({ type: 'header', key: 'h-docs', title: 'Sin carpeta' });
    }
    for (const doc of loose) result.push({ type: 'document', key: doc.id, doc });
    return result;
  }, [documents, folders, query]);

  const isEmpty = documents.length === 0 && folders.length === 0;
  const selectedDocs = documents.filter((doc) => selection.selected.includes(doc.id));
  const visibleDocIds = items.flatMap((item) => (item.type === 'document' ? [item.doc.id] : []));

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
      edges={['bottom']}>
      <Stack.Screen
        options={
          selection.isSelecting
            ? selectionHeaderOptions(theme, selection.selected.length, {
                onSelectAll: () => selection.setSelected(visibleDocIds),
                onCancel: selection.clear,
              })
            : { title: 'Mis documentos', headerRight: undefined }
        }
      />
      {!isEmpty && (
        <View style={styles.searchBox}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar documentos"
            placeholderTextColor={theme.muted}
            clearButtonMode="while-editing"
            returnKeyType="search"
            style={[
              styles.search,
              {
                color: theme.text,
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          />
        </View>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            {query ? (
              <Text style={[styles.emptyText, { color: theme.muted }]}>
                Ningún documento se llama así.
              </Text>
            ) : (
              <>
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  Aún no hay documentos
                </Text>
                <Text style={[styles.emptyText, { color: theme.muted }]}>
                  Pulsa «Escanear» y enfoca el papel con la cámara. La app detecta los bordes y lo
                  recorta sola.
                </Text>
              </>
            )}
          </View>
        }
        renderItem={({ item }) => {
          if (item.type === 'header') {
            return <Text style={[styles.header, { color: theme.muted }]}>{item.title}</Text>;
          }
          if (item.type === 'folder') {
            return (
              <FolderRow
                folder={item.folder}
                count={item.count}
                onPress={() =>
                  router.push({
                    pathname: '/folder/[id]',
                    params: { id: item.folder.id },
                  })
                }
                onLongPress={() =>
                  showFolderOptions(item.folder, {
                    onRename: () => setRenaming(item.folder),
                    onDeleted: reload,
                  })
                }
              />
            );
          }
          return (
            <DocumentRow
              doc={item.doc}
              folderName={item.folderName}
              onToggleSelect={() => selection.toggle(item.doc.id)}
              selected={selection.selected.includes(item.doc.id)}
              onPress={() =>
                selection.isSelecting
                  ? selection.toggle(item.doc.id)
                  : router.push({
                      pathname: '/document/[id]',
                      params: { id: item.doc.id },
                    })
              }
              onLongPress={() => selection.toggle(item.doc.id)}
            />
          );
        }}
      />
      {selection.isSelecting ? (
        <SelectionFooter
          docs={selectedDocs}
          onMoved={() => {
            selection.clear();
            reload();
          }}
        />
      ) : (
        <View style={[styles.footer, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <Button
            title="Nueva carpeta"
            variant="secondary"
            onPress={() => setNewFolderOpen(true)}
          />
          <Button title="Escanear" onPress={scan} loading={scanning} />
        </View>
      )}
      <View style={{ backgroundColor: theme.card }}>
        <VersionLabel />
      </View>

      <NameDialog
        visible={newFolderOpen}
        title="Nueva carpeta"
        confirmLabel="Crear"
        onCancel={() => setNewFolderOpen(false)}
        onConfirm={(name) => {
          createFolder(name);
          setNewFolderOpen(false);
          reload();
        }}
      />
      <NameDialog
        visible={renaming !== null}
        title="Renombrar carpeta"
        initialValue={renaming?.name}
        onCancel={() => setRenaming(null)}
        onConfirm={(name) => {
          if (renaming) renameFolder(renaming.id, name);
          setRenaming(null);
          reload();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBox: { paddingHorizontal: 16, paddingTop: 12 },
  search: {
    fontSize: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  list: { padding: 16, gap: 12 },
  header: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: 32 },
  empty: { alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 20, fontWeight: '600' },
  emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 21 },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
