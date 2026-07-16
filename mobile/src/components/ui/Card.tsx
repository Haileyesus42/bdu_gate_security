import { StyleSheet, View, type ViewProps } from 'react-native';

import { Colors, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';

export type CardProps = ViewProps & {
  title?: string;
};

/** Maps to .card / .sectitle in the mockup. */
export function Card({ title, style, children, ...rest }: CardProps) {
  return (
    <View style={[styles.card, style]} {...rest}>
      {title ? (
        <View style={styles.sectitle}>
          <View style={styles.dot} />
          <AppText variant="title" color={Colors.navy}>
            {title}
          </AppText>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    padding: Spacing.five,
    marginBottom: Spacing.four,
  },
  sectitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 5,
    backgroundColor: Colors.accentTint,
  },
});
