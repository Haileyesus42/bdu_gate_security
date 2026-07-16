import { StyleSheet, View } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';

export type Stat = { value: string | number; label: string; tone?: 'ok' | 'warn' };

/** Maps to .statrow / .stat in the mockup — used on Home and History. */
export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <View style={styles.row}>
      {stats.map((stat, i) => (
        <View key={stat.label} style={[styles.stat, i < stats.length - 1 && styles.divider]}>
          <AppText
            variant="title"
            color={stat.tone === 'ok' ? Colors.success : stat.tone === 'warn' ? Colors.danger : Colors.ink}>
            {stat.value}
          </AppText>
          <AppText variant="caption">{stat.label}</AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.sm,
    paddingVertical: Spacing.four,
    marginBottom: Spacing.four,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  divider: { borderRightWidth: 1, borderRightColor: Colors.border },
});
