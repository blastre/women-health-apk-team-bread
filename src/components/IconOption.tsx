import { ReactNode } from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Colors, radius, useTheme } from '../theme';

export type IconOptionTone = 'period' | 'mood' | 'pain' | 'neutral';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: IconOptionTone;
  icon?: ImageSourcePropType;
  iconName?: string;
  emoji?: string;
  accentColor?: string;
};

export function toneColor(tone: IconOptionTone, colors: Colors) {
  switch (tone) {
    case 'period':
      return colors.period;
    case 'mood':
      return colors.amber;
    case 'pain':
      return colors.fertile;
    default:
      return colors.lilac;
  }
}

export function IconOption({ label, selected, onPress, tone = 'neutral', icon, iconName, emoji, accentColor }: Props) {
  const { colors } = useTheme();
  const tint = accentColor ?? toneColor(tone, colors);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.wrap}>
      <View
        style={[
          styles.box,
          {
            borderColor: selected ? tint : colors.border,
            backgroundColor: selected ? tint + '1F' : colors.card,
          },
        ]}>
        {icon ? (
          <Image source={icon} style={styles.image} resizeMode="contain" />
        ) : iconName ? (
          <Feather name={iconName} size={28} color={tint} />
        ) : emoji ? (
          <Text style={styles.emoji}>{emoji}</Text>
        ) : null}
      </View>
      <Text style={[styles.label, { color: selected ? colors.ink : colors.textMuted }]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function IconOptionRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  wrap: { alignItems: 'center', marginRight: 12, marginBottom: 12, width: 74 },
  box: {
    width: 74,
    height: 74,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  image: { width: 34, height: 34 },
  emoji: { fontSize: 28 },
  label: { fontSize: 11.5, textAlign: 'center' },
});
