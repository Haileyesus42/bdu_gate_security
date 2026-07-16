import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { MetricTile } from '@/components/ui/MetricTile';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { computeScanStats, useScansStore } from '@/stores/scans';

function shiftDuration(startedAt: string | null): string {
  if (!startedAt) return '00:00:00';
  const ms = Date.now() - new Date(startedAt).getTime();
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export default function ProfileScreen() {
  const gatekeeper = useAuthStore((s) => s.gatekeeper);
  const [, forceTick] = useState(0);
  const scans = useScansStore((s) => s.scans);
  const stats = useMemo(() => computeScanStats(scans), [scans]);

  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  if (!gatekeeper) return null;

  const shiftStart = gatekeeper.shiftStartedAt
    ? new Date(gatekeeper.shiftStartedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : '—';

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Icon name="shield-checkmark-outline" size={20} color={Colors.white} />
          </View>
          <View style={styles.heroMeta}>
            <AppText variant="bodyMedium" color={Colors.white}>
              {gatekeeper.name}
            </AppText>
            <AppText variant="caption" color="rgba(255,255,255,0.65)">
              Gatekeeper ID · {gatekeeper.id}
            </AppText>
            <View style={styles.dutyBadge}>
              <View style={styles.dutyDot} />
              <AppText variant="caption" color={Colors.white} style={styles.dutyLabel}>
                {gatekeeper.onDuty ? 'On duty' : 'Off duty'}
              </AppText>
            </View>
          </View>
        </View>

        <Card>
          <Row label="Shift started" value={shiftStart} />
          <Row label="Duration" value={shiftDuration(gatekeeper.shiftStartedAt)} />
          <Row label="Gate station" value={gatekeeper.gateStation} last />
        </Card>

        <View style={styles.metricGrid}>
          <MetricTile value={stats.total} label="Scans today" />
          <MetricTile value={stats.matches} label="Matches" color={Colors.success} />
          <MetricTile value={stats.mismatches} label="Mismatches" color={Colors.danger} />
          <MetricTile value={`${stats.matchRate.toFixed(1)}%`} label="Match rate" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyMedium">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    backgroundColor: Colors.navy,
    borderRadius: Radii.lg,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  heroIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroMeta: { gap: 2 },
  dutyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 4,
  },
  dutyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  dutyLabel: { fontWeight: '600' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    marginBottom: Spacing.five,
  },
});
