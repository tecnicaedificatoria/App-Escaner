import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Theme } from '../lib/theme';

/** Opciones de cabecera en modo selección: «N seleccionados», «Todos» y «Cancelar». */
export function selectionHeaderOptions(
  theme: Theme,
  count: number,
  { onSelectAll, onCancel }: { onSelectAll: () => void; onCancel: () => void },
) {
  return {
    title: count === 1 ? '1 seleccionado' : `${count} seleccionados`,
    headerRight: () => (
      <View style={styles.actions}>
        <Pressable onPress={onSelectAll} hitSlop={10} accessibilityRole="button">
          <Text style={[styles.action, { color: theme.primary }]}>Todos</Text>
        </Pressable>
        <Pressable onPress={onCancel} hitSlop={10} accessibilityRole="button">
          <Text style={[styles.action, { color: theme.primary }]}>Cancelar</Text>
        </Pressable>
      </View>
    ),
  };
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 20 },
  action: { fontSize: 16 },
});
