import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { moveDocument, type ScannedDocument } from '../lib/documents';
import { sharePdfs } from '../lib/pdf';
import { useTheme } from '../lib/theme';
import { Button } from './Button';
import { FolderPicker } from './FolderPicker';

type Props = {
  /** Documentos seleccionados. */
  docs: ScannedDocument[];
  /** Tras mover: salir de la selección y recargar la lista. */
  onMoved: () => void;
};

/** Barra inferior en modo selección: mover a carpeta y compartir los PDF de todos a la vez. */
export function SelectionFooter({ docs, onMoved }: Props) {
  const theme = useTheme();
  const [picking, setPicking] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  const onShare = async () => {
    setProgress(docs.length > 1 ? `Generando 0 de ${docs.length}…` : 'Generando PDF…');
    try {
      await sharePdfs(docs, (done, total) => {
        if (total > 1) setProgress(`Generando ${done} de ${total}…`);
      });
    } catch (error) {
      Alert.alert('No se pudo compartir', error instanceof Error ? error.message : String(error));
    } finally {
      setProgress(null);
    }
  };

  const currentFolder = docs.every((doc) => (doc.folderId ?? null) === (docs[0]?.folderId ?? null))
    ? (docs[0]?.folderId ?? null)
    : undefined;

  return (
    <>
      <View style={[styles.footer, { borderColor: theme.border, backgroundColor: theme.card }]}>
        <Button
          title="Mover"
          variant="secondary"
          onPress={() => setPicking(true)}
          disabled={progress !== null}
        />
        <Button
          title={progress ?? (docs.length > 1 ? `Compartir ${docs.length} PDF` : 'Compartir PDF')}
          onPress={onShare}
          disabled={progress !== null || docs.length === 0}
        />
      </View>
      <FolderPicker
        visible={picking}
        currentFolderId={currentFolder ?? null}
        onClose={() => setPicking(false)}
        onSelect={(folderId) => {
          for (const doc of docs) moveDocument(doc, folderId);
          setPicking(false);
          onMoved();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
});
