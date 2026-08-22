import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Colors, radius, useTheme } from '../theme';

type Tone = 'lilac' | 'blush' | 'ink' | 'period' | 'fertile' | 'default';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: Tone;
  style?: ViewStyle;
};

export function Chip({ label, selected, onPress, tone = 'lilac', style }: Props) {
  const { colors } = useTheme();
  const { bg, textColor, borderColor } = resolveTone(tone, !!selected, colors);
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.chip,
        { backgroundColor: bg, borderColor },
        style,
      ]}>
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function resolveTone(tone: Tone, selected: boolean, colors: Colors) {
  if (!selected) {
    return {
      bg: colors.cardAlt,
      textColor: colors.textMuted,
      borderColor: colors.border,
    };
  }
  switch (tone) {
    case 'blush':
    case 'period':
      return { bg: colors.blushSoft, textColor: colors.blush, borderColor: colors.blushSoft };
    case 'ink':
      return { bg: colors.ink, textColor: colors.bg, borderColor: colors.ink };
    case 'lilac':
    case 'fertile':
    case 'default':
    default:
      return { bg: colors.lilacSoft, textColor: colors.lilac, borderColor: colors.lilacSoft };
  }
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  text: { fontSize: 13, fontWeight: '500' },
});
