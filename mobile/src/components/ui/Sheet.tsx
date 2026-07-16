import { StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radii, Spacing } from '@/constants/theme';

/** Maps to .sheet in the mockup — a fixed panel docked to the bottom of a scan
 * screen. Both current usages (scan/student, scan/laptop) are full-bleed camera
 * screens with no wrapping SafeAreaView, so this accounts for the bottom inset
 * (home indicator) itself rather than relying on a parent to. */
export function Sheet({ style, children, ...rest }: ViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, Spacing.five) }, style]} {...rest}>
      <View style={styles.grabber} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: Spacing.five,
    paddingTop: Spacing.four,
    shadowColor: Colors.ink,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 10,
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 4,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.four,
  },
});
