import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { StatusChip } from '@/components/ui/StatusChip';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useRosterStore } from '@/stores/roster';
import { useScansStore } from '@/stores/scans';

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <View style={styles.row}>
      <AppText variant="caption">{label}</AppText>
      <AppText variant={mono ? 'mono' : 'bodyMedium'}>{value}</AppText>
    </View>
  );
}

export default function HistoryDetailScreen() {
  const { scanId } = useLocalSearchParams<{ scanId: string }>();
  const scans = useScansStore((s) => s.scans);
  const findStudent = useRosterStore((s) => s.findStudent);
  const findLaptopBySerial = useRosterStore((s) => s.findLaptopBySerial);
  const scan = scans.find((s) => s.id === scanId);
  const student = scan ? findStudent(scan.studentId) : undefined;
  const laptop = scan ? findLaptopBySerial(scan.laptopSerial) : undefined;

  if (!scan) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <ScreenHeader title="Scan detail" />
        <View style={styles.notFound}>
          <AppText variant="caption">Scan not found.</AppText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Scan detail" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.detailTop}>
          <View style={styles.icon}>
            <Icon name="laptop-outline" size={18} color={Colors.accent} />
          </View>
          <View style={styles.detailMeta}>
            <AppText variant="bodyMedium">{scan.studentId}</AppText>
            <AppText variant="mono" style={styles.serial}>
              {scan.laptopSerial}
            </AppText>
          </View>
          <StatusChip result={scan.result} />
        </View>

        <Card title="Student information">
          <InfoRow label="Full name" value={student?.fullName ?? 'Unknown'} />
          <InfoRow label="Student ID" value={scan.studentId} mono />
          <InfoRow label="Department" value={student?.department ?? '—'} />
          <InfoRow
            label="Registered"
            value={student ? new Date(student.registeredAt).toLocaleDateString() : '—'}
          />
        </Card>

        <Card title="Laptop information">
          <InfoRow label="Serial number" value={scan.laptopSerial} mono />
          <InfoRow label="Brand" value={laptop?.brand ?? '—'} />
          <InfoRow label="Model" value={laptop?.model ?? '—'} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.paper },
  content: { padding: Spacing.five, paddingBottom: Spacing.seven },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderRadius: Radii.sm,
    padding: Spacing.four,
    marginBottom: Spacing.four,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: Colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailMeta: { flex: 1, gap: 1 },
  serial: { color: Colors.muted, fontSize: 12 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
});
