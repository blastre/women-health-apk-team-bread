import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { spacing, useTheme } from '../theme';

type Props = {
  title?: string;
  subtitle?: string;
  onProfilePress?: () => void;
};

export function TopBar({ title, subtitle, onProfilePress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.spacer} />
      <View style={styles.centerWrap}>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textFaint }]}>{subtitle}</Text> : null}
        {title ? <Text style={[styles.title, { color: colors.ink }]}>{title}</Text> : null}
      </View>
      <TouchableOpacity
        onPress={onProfilePress}
        activeOpacity={0.7}
        style={[styles.menuBtn, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}
        accessibilityLabel="Menu and profile">
        <View style={styles.menuBars}>
          <View style={[styles.bar, { backgroundColor: colors.lilac }]} />
          <View style={[styles.bar, { backgroundColor: colors.lilac }]} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  spacer: { width: 40 },
  centerWrap: { flex: 1, alignItems: 'center' },
  title: {
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    marginBottom: 2,
  },
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBars: { width: 16, gap: 4 },
  bar: { height: 2, borderRadius: 1, width: 16 },
});
