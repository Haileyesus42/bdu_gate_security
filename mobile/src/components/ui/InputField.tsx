import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Colors, FontSize, Fonts, Radii, Spacing } from '@/constants/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type InputFieldProps = TextInputProps & {
  label: string;
  icon?: IconName;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Maps to .field / .inputwrap in the mockup. `style` targets the text input itself;
 * `containerStyle` targets the outer field wrapper (e.g. for grid layouts or
 * collapsing the bottom margin on the last field in a card). */
export function InputField({ label, icon = 'create-outline', style, containerStyle, ...rest }: InputFieldProps) {
  return (
    <View style={[styles.field, containerStyle]}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <View style={styles.inputwrap}>
        <Icon name={icon} size={14} color={Colors.muted} />
        <TextInput
          placeholderTextColor={Colors.mutedPlaceholder}
          style={[styles.input, style]}
          {...rest}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: Spacing.four },
  label: { marginBottom: Spacing.two },
  inputwrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.sm,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.body,
    fontSize: FontSize.base,
    color: Colors.ink,
    padding: 0,
  },
});
