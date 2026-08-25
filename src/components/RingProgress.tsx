import { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';

type Segment = { start: number; end: number; color: string };

type Props = {
  size: number;
  thickness?: number;
  children?: ReactNode;
  segments?: Segment[];
  decorations?: ReactNode;
};

/** Generic segmented ring — 4 rotated quarter-borders approximate arbitrary
 * colored arcs. `decorations` renders extra absolutely-positioned nodes
 * (dots, icons) on top, typically placed via polarToXY(). */
// Number of rotated-border wedges used to approximate arbitrary arcs. Each
// wedge paints a fixed 90°-wide band (a property of the border-corner trick)
// but is drawn in increasing angular order so later wedges overwrite the
// trailing edge of earlier ones, leaving only a `360/SEGMENT_COUNT`-wide
// sliver visible per wedge — that sliver width is the real angular
// resolution. 24 gives 15° resolution, comfortably finer than any arc we draw.
const SEGMENT_COUNT = 24;
const STEP = 360 / SEGMENT_COUNT;

export function RingProgress({ size, thickness = 12, children, segments, decorations }: Props) {
  const { colors } = useTheme();
  const s = segments && segments.length ? segments : [{ start: 0, end: 360, color: colors.track }];
  const wedgeColors: string[] = [];
  for (let i = 0; i < SEGMENT_COUNT; i++) {
    const mid = i * STEP + STEP / 2;
    const hit = s.find((seg) => mid >= seg.start && mid < seg.end);
    wedgeColors.push(hit ? hit.color : colors.track);
  }

  const inner = size - thickness * 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: thickness,
          borderColor: colors.track,
        }}
      />
      {wedgeColors.map((color, i) => {
        const mid = i * STEP + STEP / 2;
        return (
          <View
            key={i}
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: thickness,
              borderTopColor: color,
              borderRightColor: 'transparent',
              borderBottomColor: 'transparent',
              borderLeftColor: 'transparent',
              transform: [{ rotate: `${mid - 90}deg` }],
            }}
          />
        );
      })}
      {decorations}
      <View style={{ width: inner, height: inner, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  );
}

/** Converts a ring angle (0deg = 12 o'clock, clockwise) + radius into an
 * {left, top} offset for an absolutely-positioned child of a `size`x`size`
 * container, sized `dot`x`dot`. */
export function polarToXY(size: number, radius: number, angleDeg: number, dot: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  const cx = size / 2 + radius * Math.cos(rad) - dot / 2;
  const cy = size / 2 + radius * Math.sin(rad) - dot / 2;
  return { left: cx, top: cy };
}
