import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '../lib/theme';

/**
 * Versión de la app, muy discreta: «v1.0.0 · a1b2c3».
 * El código final es la actualización por internet que está funcionando («base» si es la de la instalación).
 */
export function VersionLabel() {
  const theme = useTheme();
  const version = Constants.expoConfig?.version ?? '?';
  const update = Updates.updateId && !Updates.isEmbeddedLaunch ? Updates.updateId.slice(0, 6) : 'base';
  return (
    <Text style={[styles.text, { color: theme.muted }]} selectable>
      v{version} · {update}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 11, opacity: 0.6, paddingHorizontal: 16, paddingBottom: 4 },
});
