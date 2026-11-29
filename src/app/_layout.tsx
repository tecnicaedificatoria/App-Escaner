import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useOtaUpdate } from '../lib/useOtaUpdate';
import { useTheme } from '../lib/theme';

export default function RootLayout() {
  const theme = useTheme();
  const updating = useOtaUpdate();
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.primary,
          headerTitleStyle: { color: theme.text },
          contentStyle: { backgroundColor: theme.background },
        }}>
        <Stack.Screen name="index" options={{ title: 'Mis documentos' }} />
        <Stack.Screen name="folder/[id]" options={{ title: 'Carpeta' }} />
        <Stack.Screen name="document/[id]" options={{ title: 'Documento' }} />
      </Stack>
      {updating && (
        <View style={[StyleSheet.absoluteFill, styles.overlay, { backgroundColor: theme.background }]}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.text, { color: theme.text }]}>Actualizando PDF_CHAGES…</Text>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  text: { fontSize: 16 },
});
