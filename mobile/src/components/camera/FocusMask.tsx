import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

// Fully opaque white, not a translucent scrim — everything outside the focus
// rectangle is genuinely hidden, not just dimmed/bled-through. Only the hole
// itself (the "camera box") shows live footage.
const MASK_COLOR = Colors.white;
const LINE_HEIGHT = 3;

/** Dims everything outside a centered focus rectangle over the full-bleed camera
 * preview — the "real camera app" scanning affordance: four mask panels around a
 * transparent hole, a bracket-cornered border tracing the hole, and a sweeping
 * scan line for a sense of the camera actively working.
 *
 * Sizes itself from its own measured layout (onLayout), not useWindowDimensions —
 * this renders inside a formSheet that's a fraction of screen height (see
 * src/app/_layout.tsx's sheetAllowedDetents), so the actual container is smaller
 * than the device window and the mask needs to match that, not the full screen. */
export function FocusMask({ topOffset = 0.3, active = true }: { topOffset?: number; active?: boolean }) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (!active) return;
    sweep.value = withRepeat(withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [active, sweep]);

  function onLayout(e: LayoutChangeEvent) {
    const { width, height } = e.nativeEvent.layout;
    setSize({ width, height });
  }

  if (!size) {
    return <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none" />;
  }

  const { width, height } = size;
  const frameWidth = Math.min(width * 0.82, 360);
  const frameHeight = frameWidth * 0.52;
  const frameTop = height * topOffset;
  const frameLeft = (width - frameWidth) / 2;

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      <View style={[styles.mask, { top: 0, left: 0, right: 0, height: frameTop }]} />
      <View style={[styles.mask, { top: frameTop + frameHeight, left: 0, right: 0, bottom: 0 }]} />
      <View style={[styles.mask, { top: frameTop, height: frameHeight, left: 0, width: frameLeft }]} />
      <View
        style={[
          styles.mask,
          { top: frameTop, height: frameHeight, right: 0, width: width - frameLeft - frameWidth },
        ]}
      />

      <View style={[styles.frame, { top: frameTop, left: frameLeft, width: frameWidth, height: frameHeight }]}>
        {active ? <ScanLine frameWidth={frameWidth} frameHeight={frameHeight} sweep={sweep} /> : null}
        <View style={[styles.corner, styles.cornerTL]} />
        <View style={[styles.corner, styles.cornerTR]} />
        <View style={[styles.corner, styles.cornerBL]} />
        <View style={[styles.corner, styles.cornerBR]} />
      </View>
    </View>
  );
}

function ScanLine({
  frameWidth,
  frameHeight,
  sweep,
}: {
  frameWidth: number;
  frameHeight: number;
  sweep: SharedValue<number>;
}) {
  const travel = frameHeight - LINE_HEIGHT - 12;
  const lineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: 6 + sweep.value * travel }],
  }));

  return (
    <Animated.View style={[styles.scanLine, { width: frameWidth * 0.86, left: frameWidth * 0.07 }, lineStyle]}>
      <LinearGradient
        colors={['transparent', Colors.accent, 'transparent']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const CORNER = 26;
const CORNER_STROKE = 3;

const styles = StyleSheet.create({
  mask: { position: 'absolute', backgroundColor: MASK_COLOR },
  frame: {
    position: 'absolute',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(47,111,237,0.4)',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    height: LINE_HEIGHT,
    borderRadius: LINE_HEIGHT / 2,
    shadowColor: Colors.accent,
    shadowOpacity: 0.9,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: Colors.accent },
  cornerTL: {
    top: -1,
    left: -1,
    borderTopWidth: CORNER_STROKE,
    borderLeftWidth: CORNER_STROKE,
    borderTopLeftRadius: 16,
  },
  cornerTR: {
    top: -1,
    right: -1,
    borderTopWidth: CORNER_STROKE,
    borderRightWidth: CORNER_STROKE,
    borderTopRightRadius: 16,
  },
  cornerBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: CORNER_STROKE,
    borderLeftWidth: CORNER_STROKE,
    borderBottomLeftRadius: 16,
  },
  cornerBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: CORNER_STROKE,
    borderRightWidth: CORNER_STROKE,
    borderBottomRightRadius: 16,
  },
});
