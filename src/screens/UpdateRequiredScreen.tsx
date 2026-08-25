import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export function UpdateRequiredScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <Text style={[styles.title, { color: colors.ink }]}>Update required</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        This version of Swasthi is no longer supported. Please update the app to continue.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
  body: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
