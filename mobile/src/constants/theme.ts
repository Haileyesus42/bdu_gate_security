/**
 * Design tokens ported 1:1 from app_redesign_v3.html's :root CSS variables.
 * The mockup is a single fixed light palette (no dark-mode variant was designed),
 * so unlike the Expo default template this is one flat theme, not light/dark pair.
 */

export const Colors = {
  ink: '#101B2D',
  navy: '#173A66',
  accent: '#2F6FED',
  accentTint: '#E9F0FE',
  success: '#188A5E',
  successTint: '#E4F5EC',
  danger: '#D14343',
  dangerTint: '#FBEAEA',
  amber: '#C4870F',
  amberTint: '#FBF1DE',
  paper: '#F5F7FB',
  card: '#FFFFFF',
  border: '#E5E8F0',
  muted: '#67728A',
  mutedPlaceholder: '#9AA3B5',
  white: '#FFFFFF',
} as const;

export type ColorToken = keyof typeof Colors;

/** Font family names as registered via useFonts() in the root layout. */
export const Fonts = {
  display: 'Sora_600SemiBold',
  displayBold: 'Sora_700Bold',
  displayMedium: 'Sora_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  mono: 'IBMPlexMono_500Medium',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 6,
  three: 8,
  four: 12,
  five: 16,
  six: 24,
  seven: 32,
} as const;

export const Radii = {
  sm: 7,
  md: 9,
  lg: 10,
  pill: 999,
} as const;

/** Font sizes, kept close to the mockup's px values (that gallery renders at a fixed
 * zoom for a screenshot grid; a real device screen gets normal-sized text). */
export const FontSize = {
  xxs: 11,
  xs: 12,
  sm: 13,
  base: 14,
  md: 15,
  lg: 17,
  xl: 19,
  xxl: 22,
} as const;
