import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

import { Colors } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

/** Thin wrapper around Ionicons with this app's default size/color, so call sites
 * don't repeat them. Replaces the hand-drawn View-shape placeholders that stood in
 * for icons throughout the initial screens. */
export function Icon({ name, size = 18, color = Colors.ink }: IconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
