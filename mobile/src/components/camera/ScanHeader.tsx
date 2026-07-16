import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Colors, Spacing } from '@/constants/theme';

/** Floats over the full-bleed camera preview: a close button and title/subtitle.
 * Solid opaque white, not a gradient scrim — the mask panel it sits on top of
 * (FocusMask) is opaque too, so there's no live footage behind it to fade against. */
export function ScanHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + Spacing.two }]} pointerEvents="box-none">
      <View style={styles.row}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn} hitSlop={8}>
          <Icon name="close" size={20} color={Colors.ink} />
        </Pressable>
        <View style={styles.titleWrap}>
          <AppText variant="bodyMedium" color={Colors.ink}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color={Colors.muted}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={styles.closeBtn} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: Colors.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.four,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: { alignItems: 'center' },
});
