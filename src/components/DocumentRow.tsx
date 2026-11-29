import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { pageUri, type ScannedDocument } from '../lib/documents';
import { useTheme } from '../lib/theme';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

type Props = {
  doc: ScannedDocument;
  /** Nombre de la carpeta, para mostrarlo en los resultados de búsqueda. */
  folderName?: string;
  onPress: () => void;
  onLongPress?: () => void;
};

export function DocumentRow({ doc, folderName, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const details = [
    `${doc.pages.length} ${doc.pages.length === 1 ? 'página' : 'páginas'}`,
    formatDate(doc.updatedAt),
    folderName ? `📁 ${folderName}` : null,
  ].filter(Boolean);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.card, borderColor: theme.border },
        pressed && { opacity: 0.7 },
      ]}>
      {doc.pages[0] ? (
        <Image
          source={{ uri: pageUri(doc, doc.pages[0]) }}
          style={[styles.thumb, { borderColor: theme.border }]}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.thumb, { borderColor: theme.border }]} />
      )}
      <View style={styles.text}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={2}>
          {doc.name}
        </Text>
        <Text style={[styles.meta, { color: theme.muted }]} numberOfLines={1}>
          {details.join(' · ')}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  thumb: { width: 56, height: 74, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth },
  text: { flex: 1, gap: 4 },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 13 },
});
