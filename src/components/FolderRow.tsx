import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Folder } from '../lib/folders';
import { useTheme } from '../lib/theme';

type Props = {
  folder: Folder;
  count: number;
  onPress: () => void;
  onLongPress: () => void;
};

export function FolderRow({ folder, count, onPress, onLongPress }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.card, borderColor: theme.border },
        pressed && { opacity: 0.7 },
      ]}>
      <Text style={styles.icon}>📁</Text>
      <View style={styles.text}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {folder.name}
        </Text>
        <Text style={[styles.meta, { color: theme.muted }]}>
          {count} {count === 1 ? 'documento' : 'documentos'}
        </Text>
      </View>
      <Text style={[styles.chevron, { color: theme.muted }]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  icon: { fontSize: 26 },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 13 },
  chevron: { fontSize: 26, fontWeight: '300' },
});
