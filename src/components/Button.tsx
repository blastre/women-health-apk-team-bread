import { StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { radius, useTheme } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'soft';
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({ label, onPress, variant = 'primary', disabled, style }: Props) {
  const { colors } = useTheme();
  const isPrimary = variant === 'primary';
  const isSoft = variant === 'soft';
  const isGhost = variant === 'ghost';
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.btn,
        isPrimary && { backgroundColor: colors.lilac },
        isSoft && { backgroundColor: colors.cardAlt },
        isGhost && { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
        disabled && { opacity: 0.5 },
        style,
      ]}>
      <Text
        style={[
          styles.label,
          { color: isPrimary ? colors.bg : colors.ink },
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  label: { fontSize: 16, fontWeight: '600' },
});
