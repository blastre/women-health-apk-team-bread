import { StyleSheet, Switch, Text, View } from 'react-native';
import { ob } from '../palette';

export type ToggleItem = { key: string; label: string };

type Props = {
  items: ToggleItem[];
  values: Record<string, boolean>;
  onChange: (key: string, next: boolean) => void;
};

export function ToggleRowList({ items, values, onChange }: Props) {
  return (
    <View>
      {items.map((it, idx) => (
        <View key={it.key} style={[styles.row, idx < items.length - 1 && styles.rowBorder]}>
          <Text style={styles.label}>{it.label}</Text>
          <Switch
            value={!!values[it.key]}
            onValueChange={(v) => onChange(it.key, v)}
            trackColor={{ true: ob.link, false: ob.track }}
            thumbColor="#FFFFFF"
            ios_backgroundColor={ob.track}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: ob.border },
  label: { flex: 1, fontSize: 15, color: ob.text, paddingRight: 12, lineHeight: 20 },
});
