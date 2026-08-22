import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { spacing, useTheme } from '../theme';

type Props = {
  title?: string;
  subtitle?: string;
  initial?: string;
  onProfilePress?: () => void;
};

export function TopBar({ title, subtitle, initial = 'A', onProfilePress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textFaint }]}>{subtitle}</Text> : null}
        {title ? <Text style={[styles.title, { color: colors.ink }]}>{title}</Text> : null}
      </View>
      <TouchableOpacity
        onPress={onProfilePress}
        activeOpacity={0.7}
        style={[
          styles.avatar,
          { backgroundColor: colors.lilacSoft, borderColor: colors.border },
        ]}
        accessibilityLabel="My profile">
        <Text style={[styles.avatarText, { color: colors.lilac }]}>{initial.toUpperCase()}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    marginBottom: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
