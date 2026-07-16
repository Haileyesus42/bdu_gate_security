import { StyleSheet, View } from 'react-native';

import { Colors, Radii } from '@/constants/theme';
import type { ScanResult } from '@/data/types';

import { AppText } from './AppText';

/** Maps to .chip.ok / .chip.bad in the mockup. */
export function StatusChip({ result }: { result: ScanResult }) {
  const ok = result === 'verified';
  return (
    <View style={[styles.chip, { backgroundColor: ok ? Colors.successTint : Colors.dangerTint }]}>
      <AppText variant="caption" color={ok ? Colors.success : Colors.danger} style={styles.label}>
        {ok ? 'Verified' : 'Mismatch'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    alignSelf: 'flex-start',
  },
  label: { fontWeight: '600' },
});
