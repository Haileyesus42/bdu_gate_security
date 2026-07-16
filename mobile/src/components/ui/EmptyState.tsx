import { StyleSheet, View } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export function EmptyState({ icon, title, message }: { icon: IconName; title: string; message: string }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Icon name={icon} size={22} color={Colors.muted} />
      </View>
      <AppText variant="bodyMedium" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="caption" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.lg,
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.five,
    gap: 4,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: Colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.two,
  },
  title: { textAlign: 'center' },
  message: { textAlign: 'center' },
});
