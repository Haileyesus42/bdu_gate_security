import Constants from 'expo-constants';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { API_URL } from '@/api/config';
import { ScreenHeader } from '@/components/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { useRosterStore } from '@/stores/roster';
import { useScansStore } from '@/stores/scans';

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.row, last && styles.rowLast]}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant="bodyMedium" numberOfLines={1} style={styles.rowValue}>
        {value}
      </AppText>
    </View>
  );
}

export default function SettingsScreen() {
  const gatekeeper = useAuthStore((s) => s.gatekeeper);
  const signOut = useAuthStore((s) => s.signOut);
  const [signingOut, setSigningOut] = useState(false);

  const rosterSyncing = useRosterStore((s) => s.syncing);
  const syncRoster = useRosterStore((s) => s.syncRoster);
  const students = useRosterStore((s) => s.students);
  const laptops = useRosterStore((s) => s.laptops);

  const scans = useScansStore((s) => s.scans);
  const outboxSyncing = useScansStore((s) => s.syncingOutbox);
  const syncOutbox = useScansStore((s) => s.syncOutbox);
  const pendingCount = useMemo(() => scans.filter((s) => s.syncedAt === null).length, [scans]);

  const syncing = rosterSyncing || outboxSyncing;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card title="Sync status">
          <Row label="Roster" value={`${students.length} students · ${laptops.length} laptops`} />
          <Row label="Pending scans" value={pendingCount === 0 ? 'All synced' : `${pendingCount} waiting to sync`} />
          <Row label="Server" value={API_URL} last />
        </Card>

        <Button
          label={syncing ? 'Syncing…' : 'Sync now'}
          variant="ghost"
          loading={syncing}
          onPress={() => {
            syncRoster();
            syncOutbox();
          }}
          style={styles.syncButton}
        />

        <Card title="Gate station">
          <Row label="Gatekeeper ID" value={gatekeeper?.id ?? '—'} />
          <Row label="Gate station" value={gatekeeper?.gateStation ?? '—'} last />
        </Card>

        <View style={styles.notice}>
          <AppText variant="caption" color={Colors.navy}>
            App version {Constants.expoConfig?.version ?? '1.0.0'}
          </AppText>
        </View>

        <Button
          label="Log out"
          variant="danger"
          loading={signingOut}
          onPress={async () => {
            setSigningOut(true);
            await signOut();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  rowValue: { flexShrink: 1, textAlign: 'right' },
  syncButton: { marginBottom: Spacing.four },
  notice: {
    backgroundColor: Colors.accentTint,
    borderRadius: Radii.sm,
    padding: Spacing.four,
    marginBottom: Spacing.four,
    alignItems: 'center',
  },
});
