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
  /** Si se pasa, se muestra a la izquierda un círculo para seleccionar el documento. */
  onToggleSelect?: () => void;
  selected?: boolean;
};

export function DocumentRow({
  doc,
  folderName,
  onPress,
  onLongPress,
  onToggleSelect,
  selected = false,
}: Props) {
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
        { backgroundColor: theme.card, borderColor: selected ? theme.primary : theme.border },
        selected && styles.rowSelected,
        pressed && { opacity: 0.7 },
      ]}>
      {onToggleSelect && (
        <Pressable
          onPress={onToggleSelect}
          hitSlop={12}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected }}
          accessibilityLabel={`Seleccionar ${doc.name}`}
          style={[
            styles.check,
            selected
              ? { backgroundColor: theme.primary, borderColor: theme.primary }
              : { borderColor: theme.muted },
          ]}>
          {selected && <Text style={[styles.checkMark, { color: theme.onPrimary }]}>✓</Text>}
        </Pressable>
      )}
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
  rowSelected: { borderWidth: 2, padding: 11 },
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { fontSize: 15, fontWeight: '700', lineHeight: 18 },
});
