import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '../lib/theme';

type Props = {
  visible: boolean;
  title: string;
  initialValue?: string;
  confirmLabel?: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
};

/** Diálogo para escribir un nombre (crear o renombrar una carpeta). Funciona igual en Android e iOS. */
export function NameDialog({
  visible,
  title,
  initialValue = '',
  confirmLabel = 'Guardar',
  onConfirm,
  onCancel,
}: Props) {
  const theme = useTheme();
  const [value, setValue] = useState(initialValue);

  const canConfirm = value.trim().length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onShow={() => setValue(initialValue)}
      onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <View style={[styles.box, { backgroundColor: theme.card }]}>
          <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            autoFocus
            placeholder="Nombre"
            placeholderTextColor={theme.muted}
            returnKeyType="done"
            onSubmitEditing={() => canConfirm && onConfirm(value)}
            style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          />
          <View style={styles.actions}>
            <Pressable onPress={onCancel} hitSlop={8} accessibilityRole="button">
              <Text style={[styles.action, { color: theme.muted }]}>Cancelar</Text>
            </Pressable>
            <Pressable
              onPress={() => onConfirm(value)}
              disabled={!canConfirm}
              hitSlop={8}
              accessibilityRole="button">
              <Text style={[styles.action, { color: theme.primary, opacity: canConfirm ? 1 : 0.4 }]}>
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
    padding: 24,
  },
  box: { borderRadius: 16, padding: 20, gap: 16 },
  title: { fontSize: 18, fontWeight: '600' },
  input: {
    fontSize: 16,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 28 },
  action: { fontSize: 16, fontWeight: '600' },
});
