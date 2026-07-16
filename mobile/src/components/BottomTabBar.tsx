import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Colors, Spacing } from '@/constants/theme';

const TAB_META: Record<string, { label: string; icon: IconName; iconFocused: IconName }> = {
  index: { label: 'Home', icon: 'home-outline', iconFocused: 'home' },
  'add-student': { label: 'Add student', icon: 'person-add-outline', iconFocused: 'person-add' },
  history: { label: 'History', icon: 'time-outline', iconFocused: 'time' },
  settings: { label: 'Settings', icon: 'settings-outline', iconFocused: 'settings' },
};

/** Maps to .bottomnav / .navitem / .fab in the mockup. The FAB isn't a fourth tab
 * route — it opens the scan-type picker (see src/app/scan/index.tsx), matching the
 * mockup's single center action for "start a scan". */
export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  // Tabs.Screen's `href: null` gets translated by expo-router into
  // `tabBarItemStyle: { display: 'none' }` on the underlying descriptor — that's the
  // signal a custom tabBar has to filter on, `href` itself isn't preserved here.
  const visibleRoutes = state.routes.filter((route) => {
    const flat = StyleSheet.flatten(descriptors[route.key].options.tabBarItemStyle);
    return flat?.display !== 'none';
  });

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {visibleRoutes.slice(0, 2).map((route) => renderItem(route))}
      <Pressable style={styles.fab} onPress={() => router.push('/scan')}>
        <Icon name="scan-outline" size={22} color={Colors.white} />
      </Pressable>
      {visibleRoutes.slice(2).map((route) => renderItem(route))}
    </View>
  );

  function renderItem(route: (typeof state.routes)[number]) {
    const focused = state.routes[state.index].key === route.key;
    const meta = TAB_META[route.name] ?? { label: route.name, icon: 'ellipse-outline' as IconName, iconFocused: 'ellipse' as IconName };
    return (
      <Pressable
        key={route.key}
        style={styles.item}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        }}>
        <Icon name={focused ? meta.iconFocused : meta.icon} size={20} color={focused ? Colors.accent : Colors.muted} />
        <AppText variant="caption" color={focused ? Colors.accent : Colors.muted} style={styles.label}>
          {meta.label}
        </AppText>
      </Pressable>
    );
  }
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: Spacing.three,
    paddingHorizontal: Spacing.four,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  item: { alignItems: 'center', gap: 3, flex: 1 },
  label: { fontWeight: '500' },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -26,
    shadowColor: Colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});
