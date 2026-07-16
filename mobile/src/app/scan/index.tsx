import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Colors, Radii, Spacing } from '@/constants/theme';

/** Opened by the bottom nav's center FAB. This whole "scan" route group is
 * presented as a formSheet (see src/app/_layout.tsx) — a native bottom sheet, not a
 * full-screen cover — so this screen is just normal content inside it, not its own
 * fake overlay+sheet (the sheet chrome, backdrop, and grabber are the OS's, not
 * hand-rolled here). */
export default function ScanPickerScreen() {
  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <View style={styles.content}>
        <AppText variant="displaySm" style={styles.title}>
          Start a scan
        </AppText>
        <Option
          icon="barcode-outline"
          label="Scan student ID"
          subtitle="Opens Align ID barcode"
          onPress={() => router.replace('/scan/student')}
        />
        <Option
          icon="laptop-outline"
          label="Scan laptop serial"
          subtitle="Opens Align serial number"
          onPress={() => router.replace('/scan/laptop')}
        />
        <Pressable onPress={() => router.back()} style={styles.cancel}>
          <AppText variant="bodyMedium" color={Colors.muted}>
            Cancel
          </AppText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Option({
  icon,
  label,
  subtitle,
  onPress,
}: {
  icon: IconName;
  label: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.option} onPress={onPress}>
      <View style={styles.optionIcon}>
        <Icon name={icon} size={18} color={Colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyMedium">{label}</AppText>
        <AppText variant="caption">{subtitle}</AppText>
      </View>
      <Icon name="chevron-forward" size={16} color={Colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.card },
  content: { padding: Spacing.five, gap: Spacing.three },
  title: { marginBottom: Spacing.two },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
    backgroundColor: Colors.paper,
    borderRadius: Radii.md,
    padding: Spacing.four,
  },
  optionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancel: { alignItems: 'center', paddingVertical: Spacing.three, marginTop: Spacing.two },
});
