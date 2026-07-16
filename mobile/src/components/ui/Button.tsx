import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Colors, FontSize, Fonts, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';

export type ButtonProps = PressableProps & {
  label: string;
  variant?: 'primary' | 'ghost' | 'danger';
  loading?: boolean;
};

/** Maps to .btn / .btn.primary / .btn.ghost in the mockup. */
export function Button({ label, variant = 'primary', loading, disabled, style, ...rest }: ButtonProps) {
  return (
    <Pressable
      disabled={disabled || loading}
      style={(state) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'ghost' && styles.ghost,
        variant === 'danger' && styles.danger,
        (disabled || loading) && styles.disabled,
        state.pressed && styles.pressed,
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? Colors.white : Colors.accent} />
      ) : (
        <AppText
          style={[
            styles.label,
            variant === 'primary' && { color: Colors.white },
            variant === 'ghost' && { color: Colors.ink },
            variant === 'danger' && { color: Colors.danger },
          ]}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.sm,
    paddingVertical: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: Fonts.display,
    fontSize: FontSize.base,
  },
  primary: { backgroundColor: Colors.accent },
  ghost: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.border },
  danger: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.dangerTint },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
});
