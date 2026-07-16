import { StyleSheet, View } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';
import { initials } from '@/utils/format';

import { AppText } from './AppText';

export type IdCardProps = {
  fullName: string;
  subtitle: string;
  tone?: 'default' | 'success';
};

/** Maps to .idcard in the mockup — used on Home's "recently verified" and the
 * scan-student-id confirmation sheet. */
export function IdCard({ fullName, subtitle, tone = 'default' }: IdCardProps) {
  return (
    <View style={[styles.idcard, tone === 'success' && styles.idcardSuccess]}>
      <View style={[styles.avatar, tone === 'success' && styles.avatarSuccess]}>
        <AppText variant="bodyMedium" color={tone === 'success' ? Colors.white : Colors.accent}>
          {initials(fullName)}
        </AppText>
      </View>
      <View style={styles.meta}>
        <AppText variant="bodyMedium" style={styles.name}>
          {fullName}
        </AppText>
        <AppText variant="mono" style={styles.sub}>
          {subtitle}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  idcard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    backgroundColor: Colors.paper,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    padding: Spacing.four,
  },
  idcardSuccess: { backgroundColor: Colors.successTint, borderColor: Colors.successTint },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSuccess: { backgroundColor: Colors.success },
  meta: { flex: 1 },
  name: { marginBottom: 1 },
  sub: { color: Colors.muted, fontSize: 12 },
});
