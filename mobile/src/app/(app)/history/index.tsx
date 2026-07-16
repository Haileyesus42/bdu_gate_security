import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { HistoryListItem } from '@/components/ui/HistoryListItem';
import { StatRow } from '@/components/ui/StatRow';
import { Colors, Spacing } from '@/constants/theme';
import { useRosterStore } from '@/stores/roster';
import { computeScanStats, useScansStore } from '@/stores/scans';

export default function HistoryScreen() {
  const scans = useScansStore((s) => s.scans);
  const stats = useMemo(() => computeScanStats(scans), [scans]);
  const findStudent = useRosterStore((s) => s.findStudent);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="History" />
      <FlatList
        data={scans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <StatRow
            stats={[
              { value: stats.total, label: 'Total scans' },
              { value: stats.matches, label: 'Matches', tone: 'ok' },
              { value: stats.mismatches, label: 'Mismatches', tone: 'warn' },
            ]}
          />
        }
        renderItem={({ item }) => (
          <HistoryListItem
            scan={item}
            student={findStudent(item.studentId)}
            onPress={() => router.push(`/history/${item.id}`)}
          />
        )}
        style={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  list: { flex: 1 },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven, gap: Spacing.three },
});
