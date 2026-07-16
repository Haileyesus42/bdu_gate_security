import { StyleSheet, View } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';

/** Maps to .metric in the mockup — used on Profile's metric grid. */
export function MetricTile({ value, label, color }: { value: string | number; label: string; color?: string }) {
  return (
    <View style={styles.metric}>
      <AppText variant="title" color={color ?? Colors.ink}>
        {value}
      </AppText>
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  metric: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    gap: 2,
  },
});
