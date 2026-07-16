import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

export function ShutterButton({ onPress, busy, disabled }: { onPress: () => void; busy?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled || busy} style={styles.outer}>
      {busy ? <ActivityIndicator color={Colors.accent} /> : <View style={styles.inner} />}
    </Pressable>
  );
}

const SIZE = 72;
const INNER = 58;

const styles = StyleSheet.create({
  outer: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    borderWidth: 4,
    borderColor: Colors.accent,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.ink,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  inner: {
    width: INNER,
    height: INNER,
    borderRadius: INNER / 2,
    backgroundColor: Colors.accent,
  },
});
