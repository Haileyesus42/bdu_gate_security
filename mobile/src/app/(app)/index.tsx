import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { HistoryListItem } from '@/components/ui/HistoryListItem';
import { Icon, type IconName } from '@/components/ui/Icon';
import { StatRow } from '@/components/ui/StatRow';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { useRosterStore } from '@/stores/roster';
import { computeScanStats, useScansStore } from '@/stores/scans';

const RECENT_COUNT = 3;

export default function HomeScreen() {
  const gatekeeper = useAuthStore((s) => s.gatekeeper);
  const scans = useScansStore((s) => s.scans);
  const outboxSyncing = useScansStore((s) => s.syncingOutbox);
  const rosterSyncing = useRosterStore((s) => s.syncing);
  const findStudent = useRosterStore((s) => s.findStudent);

  const stats = useMemo(() => computeScanStats(scans), [scans]);
  const recent = scans.slice(0, RECENT_COUNT);
  const pendingCount = useMemo(() => scans.filter((s) => s.syncedAt === null).length, [scans]);
  const syncing = outboxSyncing || rosterSyncing;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Home" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.greet}>
          <AppText variant="displaySm">
            Good afternoon, {gatekeeper?.name.split(' ')[0] ?? 'Gatekeeper'}
          </AppText>
          <View style={styles.greetMeta}>
            <AppText variant="caption">{gatekeeper?.gateStation}</AppText>
            {gatekeeper ? (
              <View style={[styles.dutyBadge, !gatekeeper.onDuty && styles.dutyBadgeOff]}>
                <View style={[styles.dutyDot, !gatekeeper.onDuty && styles.dutyDotOff]} />
                <AppText variant="caption" color={gatekeeper.onDuty ? Colors.success : Colors.muted} style={styles.dutyLabel}>
                  {gatekeeper.onDuty ? 'On duty' : 'Off duty'}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>

        <Pressable style={styles.syncRow} onPress={() => router.push('/settings')}>
          <Icon
            name={syncing ? 'sync-outline' : pendingCount > 0 ? 'cloud-upload-outline' : 'cloud-done-outline'}
            size={14}
            color={syncing ? Colors.accent : pendingCount > 0 ? Colors.amber : Colors.muted}
          />
          <AppText
            variant="caption"
            color={syncing ? Colors.accent : pendingCount > 0 ? Colors.amber : Colors.muted}
            style={styles.syncText}>
            {syncing ? 'Syncing…' : pendingCount > 0 ? `${pendingCount} scan${pendingCount === 1 ? '' : 's'} waiting to sync` : 'All synced'}
          </AppText>
        </Pressable>

        <StatRow
          stats={[
            { value: stats.total, label: 'Scans today' },
            { value: stats.matches, label: 'Matches', tone: 'ok' },
            { value: stats.mismatches, label: 'Mismatches', tone: 'warn' },
          ]}
        />

        <AppText variant="label" style={styles.sectionLabel}>
          SCAN
        </AppText>
        <ActionCard
          icon="barcode-outline"
          title="Scan student ID"
          subtitle="Opens Align ID barcode"
          onPress={() => router.push('/scan/student')}
        />
        <ActionCard
          icon="laptop-outline"
          title="Scan laptop serial"
          subtitle="Opens Align serial number"
          onPress={() => router.push('/scan/laptop')}
          style={{ marginBottom: Spacing.five }}
        />

        <View style={styles.sectionHeadRow}>
          <AppText variant="label" style={styles.sectionLabelInline}>
            RECENTLY VERIFIED
          </AppText>
          {scans.length > RECENT_COUNT ? (
            <Pressable onPress={() => router.push('/history')}>
              <AppText variant="caption" color={Colors.accent} style={styles.viewAll}>
                View all
              </AppText>
            </Pressable>
          ) : null}
        </View>

        {recent.length === 0 ? (
          <EmptyState
            icon="scan-outline"
            title="No scans yet today"
            message="Verified students will show up here as you scan them at the gate."
          />
        ) : (
          <View style={styles.recentList}>
            {recent.map((scan) => (
              <HistoryListItem
                key={scan.id}
                scan={scan}
                student={findStudent(scan.studentId)}
                onPress={() => router.push(`/history/${scan.id}`)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionCard({
  icon,
  title,
  subtitle,
  onPress,
  style,
}: {
  icon: IconName;
  title: string;
  subtitle: string;
  onPress: () => void;
  style?: object;
}) {
  return (
    <Pressable style={[styles.actionCard, style]} onPress={onPress}>
      <View style={styles.actionIcon}>
        <Icon name={icon} size={20} color={Colors.accent} />
      </View>
      <View style={styles.actionText}>
        <AppText variant="bodyMedium">{title}</AppText>
        <AppText variant="caption">{subtitle}</AppText>
      </View>
      <Icon name="chevron-forward" size={16} color={Colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven },
  greet: { marginBottom: Spacing.three, gap: 4 },
  greetMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  dutyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successTint,
    borderRadius: Radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  dutyBadgeOff: { backgroundColor: Colors.paper },
  dutyDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  dutyDotOff: { backgroundColor: Colors.muted },
  dutyLabel: { fontWeight: '600' },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: Spacing.four },
  syncText: { fontWeight: '500' },
  sectionLabel: { textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: Spacing.three },
  sectionLabelInline: { textTransform: 'uppercase', letterSpacing: 0.4 },
  sectionHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  viewAll: { fontWeight: '600' },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    padding: Spacing.four,
    marginBottom: Spacing.three,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: Colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { flex: 1, gap: 1 },
  recentList: { gap: Spacing.three },
});
