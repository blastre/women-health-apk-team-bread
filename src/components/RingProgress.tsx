import { ReactNode } from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';

type Props = {
  size: number;
  thickness?: number;
  children?: ReactNode;
  segments?: SegmentInput[];
  indicatorAngle?: number;
};

type SegmentInput = {
  start: number;
  end: number;
  color: string;
};

export function RingProgress({
  size,
  thickness = 12,
  children,
  segments,
  indicatorAngle = 300,
}: Props) {
  const { colors } = useTheme();
  const s =
    segments && segments.length
      ? segments
      : [
          { start: 0, end: 64, color: colors.blush },
          { start: 141, end: 219, color: colors.mint },
        ];
  const quarters: string[] = ['', '', '', ''];
  for (let q = 0; q < 4; q++) {
    const mid = q * 90 + 45;
    const hit = s.find((seg) => mid >= seg.start && mid < seg.end);
    quarters[q] = hit ? hit.color : colors.track;
  }

  const inner = size - thickness * 2;
  const dotSize = 14;
  const rad = (indicatorAngle - 90) * (Math.PI / 180);
  const r = (size - thickness) / 2;
  const cx = size / 2 + r * Math.cos(rad) - dotSize / 2;
  const cy = size / 2 + r * Math.sin(rad) - dotSize / 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: thickness,
          borderColor: colors.track,
        }}
      />
      {quarters.map((color, i) => (
        <View
          key={i}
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
            transform: [{ rotate: `${i * 90 - 45}deg` }],
          }}
        />
      ))}
      <View
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          backgroundColor: colors.ink,
          borderWidth: 3,
          borderColor: colors.bg,
        }}
      />
      <View style={{ width: inner, height: inner, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  );
}
