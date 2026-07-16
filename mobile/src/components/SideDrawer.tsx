import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Colors, Radii, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { useDrawerStore } from '@/stores/drawer';
import { useRosterStore } from '@/stores/roster';
import { useScansStore } from '@/stores/scans';
import { initials } from '@/utils/format';

const DRAWER_WIDTH = 296;

/** Opened by the hamburger icon in ScreenHeader. Deliberately doesn't duplicate the
 * bottom tab bar (Home / Add student / History / Settings) — this is for things
 * that don't have a one-tap home already: a quick sync trigger and sign-out from
 * wherever you are, plus a shortcut to the profile/settings screens. */
export function SideDrawer() {
  const insets = useSafeAreaInsets();
  const isOpen = useDrawerStore((s) => s.isOpen);
  const close = useDrawerStore((s) => s.close);
  const gatekeeper = useAuthStore((s) => s.gatekeeper);
  const signOut = useAuthStore((s) => s.signOut);
  const syncRoster = useRosterStore((s) => s.syncRoster);
  const syncOutbox = useScansStore((s) => s.syncOutbox);

  const [mounted, setMounted] = useState(false);
  const translateX = useSharedValue(-DRAWER_WIDTH);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      translateX.value = withTiming(0, { duration: 220 });
    } else {
      translateX.value = withTiming(-DRAWER_WIDTH, { duration: 200 }, (finished) => {
        if (finished) runOnJS(setMounted)(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const panelStyle = useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] }));

  if (!mounted) return null;

  function nav(path: '/settings' | '/profile') {
    close();
    router.push(path);
  }

  return (
    <Modal transparent visible animationType="none" onRequestClose={close} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={close} />
      <Animated.View
        style={[
          styles.panel,
          { paddingTop: insets.top + Spacing.five, paddingBottom: insets.bottom + Spacing.five },
          panelStyle,
        ]}>
        <Pressable style={styles.profileRow} onPress={() => nav('/profile')}>
          <View style={styles.avatar}>
            <AppText variant="bodyMedium" color={Colors.white}>
              {gatekeeper ? initials(gatekeeper.name) : '—'}
            </AppText>
          </View>
          <View style={styles.profileMeta}>
            <AppText variant="bodyMedium" numberOfLines={1}>
              {gatekeeper?.name ?? 'Gatekeeper'}
            </AppText>
            <AppText variant="caption" numberOfLines={1}>
              {gatekeeper?.gateStation ?? '—'}
            </AppText>
          </View>
        </Pressable>

        <View style={styles.divider} />

        <DrawerItem icon="settings-outline" label="Settings" onPress={() => nav('/settings')} />
        <DrawerItem
          icon="sync-outline"
          label="Sync now"
          onPress={() => {
            close();
            syncRoster();
            syncOutbox();
          }}
        />

        <View style={styles.spacer} />
        <View style={styles.divider} />

        <DrawerItem
          icon="log-out-outline"
          label="Log out"
          tone="danger"
          onPress={() => {
            close();
            signOut();
          }}
        />
      </Animated.View>
    </Modal>
  );
}

function DrawerItem({
  icon,
  label,
  onPress,
  tone,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: 'danger';
}) {
  return (
    <Pressable style={styles.item} onPress={onPress}>
      <Icon name={icon} size={19} color={tone === 'danger' ? Colors.danger : Colors.muted} />
      <AppText variant="bodyMedium" color={tone === 'danger' ? Colors.danger : Colors.ink}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(16,27,45,0.4)' },
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.five,
    shadowColor: Colors.ink,
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 4, height: 0 },
    elevation: 12,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four, paddingBottom: Spacing.four },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    backgroundColor: Colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMeta: { flex: 1, minWidth: 0 },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.three },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.four, paddingVertical: Spacing.four },
  spacer: { flex: 1 },
});
