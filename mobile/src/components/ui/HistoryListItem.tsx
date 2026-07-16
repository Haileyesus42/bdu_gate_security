import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';
import type { ScanEvent, Student } from '@/data/types';

import { AppText } from './AppText';
import { Icon } from './Icon';
import { StatusChip } from './StatusChip';

export type HistoryListItemProps = {
  scan: ScanEvent;
  student: Student | undefined;
  onPress?: () => void;
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
}

/** Maps to .hitem in the mockup — used on the History list. */
export function HistoryListItem({ scan, student, onPress }: HistoryListItemProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={styles.icon}>
        <Icon name="laptop-outline" size={16} color={Colors.muted} />
      </View>
      <View style={styles.meta}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {student?.studentId ?? scan.studentId}
        </AppText>
        <AppText variant="mono" style={styles.sn} numberOfLines={1}>
          {scan.laptopSerial}
        </AppText>
        <AppText variant="caption" numberOfLines={1}>
          {student ? `${student.fullName} · ${student.department}` : 'Unknown student'}
        </AppText>
      </View>
      <View style={styles.right}>
        <AppText variant="caption" style={styles.time}>
          {formatTime(scan.scannedAt)}
        </AppText>
        <StatusChip result={scan.result} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.sm,
    padding: Spacing.three,
  },
  pressed: { opacity: 0.7 },
  icon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flex: 1, minWidth: 0, gap: 1 },
  sn: { fontSize: 12, color: Colors.muted },
  right: { alignItems: 'flex-end', gap: 4 },
  time: { marginBottom: 0 },
});
