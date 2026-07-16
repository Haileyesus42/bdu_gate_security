import { StyleSheet, Text, type TextProps } from 'react-native';

import { Colors, FontSize, Fonts } from '@/constants/theme';

type Variant = 'display' | 'displaySm' | 'title' | 'body' | 'bodyMedium' | 'label' | 'caption' | 'mono' | 'monoLg';

export type AppTextProps = TextProps & {
  variant?: Variant;
  color?: string;
};

/** Text primitive matching the mockup's h1/h2/h3/.disp/.mono conventions. */
export function AppText({ style, variant = 'body', color, ...rest }: AppTextProps) {
  return <Text style={[styles.base, styles[variant], color ? { color } : null, style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: { color: Colors.ink },
  display: { fontFamily: Fonts.display, fontSize: FontSize.xxl },
  displaySm: { fontFamily: Fonts.display, fontSize: FontSize.lg },
  title: { fontFamily: Fonts.display, fontSize: FontSize.md },
  body: { fontFamily: Fonts.body, fontSize: FontSize.base },
  bodyMedium: { fontFamily: Fonts.bodyMedium, fontSize: FontSize.base },
  label: { fontFamily: Fonts.bodyMedium, fontSize: FontSize.xs, color: Colors.muted },
  caption: { fontFamily: Fonts.body, fontSize: FontSize.xxs, color: Colors.muted },
  mono: { fontFamily: Fonts.mono, fontSize: FontSize.base },
  monoLg: { fontFamily: Fonts.mono, fontSize: FontSize.lg },
});
