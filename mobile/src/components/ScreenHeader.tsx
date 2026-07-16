import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Colors, Radii } from '@/constants/theme';
import { useDrawerStore } from '@/stores/drawer';

/** Maps to .header in the mockup — menu glyph, screen title, avatar that opens Profile. */
export function ScreenHeader({ title }: { title: string }) {
  const openDrawer = useDrawerStore((s) => s.open);
  return (
    <View style={styles.header}>
      <Pressable onPress={openDrawer} style={styles.iconBtn} hitSlop={8}>
        <Icon name="menu-outline" size={18} color={Colors.ink} />
      </Pressable>
      <AppText variant="title">{title}</AppText>
      <Pressable onPress={() => router.push('/profile')} style={[styles.iconBtn, styles.avatar]}>
        <Icon name="person-circle-outline" size={20} color={Colors.accent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { backgroundColor: Colors.accentTint, borderColor: Colors.accentTint },
});
