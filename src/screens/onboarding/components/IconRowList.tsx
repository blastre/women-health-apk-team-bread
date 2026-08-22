import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ob } from '../palette';

export type IconRowItem = {
  key: string;
  label: string;
  glyph?: string;
  iconBg?: string;
  iconColor?: string;
};

type Props = {
  items: IconRowItem[];
  selected?: string[];
  onToggle?: (key: string) => void;
  onPress?: (key: string) => void;
  chevron?: boolean;
};

/** Rows used by "track priorities" (multi-select, icon circle) and
 * "period frequency" (single tap-to-navigate, chevron, no icon). */
export function IconRowList({ items, selected = [], onToggle, onPress, chevron }: Props) {
  return (
    <View>
      {items.map((it) => {
        const isSelected = selected.includes(it.key);
        return (
          <TouchableOpacity
            key={it.key}
            onPress={() => (onToggle ? onToggle(it.key) : onPress?.(it.key))}
            activeOpacity={0.8}
            style={[styles.row, isSelected && styles.rowSelected]}>
            {it.glyph ? (
              <View style={[styles.iconCircle, { backgroundColor: it.iconBg }]}>
                <Text style={[styles.glyph, { color: it.iconColor }]}>{it.glyph}</Text>
              </View>
            ) : null}
            <Text style={styles.label}>{it.label}</Text>
            {chevron ? <Text style={styles.chevron}>›</Text> : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ob.row,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  rowSelected: {
    backgroundColor: ob.selectedTeal,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  glyph: { fontSize: 16 },
  label: { flex: 1, fontSize: 15.5, fontWeight: '600', color: ob.link },
  chevron: { fontSize: 20, color: ob.link, marginLeft: 8 },
});
