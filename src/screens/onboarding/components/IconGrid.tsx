import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ob } from '../palette';

export type IconGridItem = {
  key: string;
  label: string;
  glyph: string;
  iconBg: string;
  iconColor: string;
};

type Props = {
  items: IconGridItem[];
  selected: string[];
  onToggle: (key: string) => void;
};

export function IconGrid({ items, selected, onToggle }: Props) {
  return (
    <View style={styles.grid}>
      {items.map((it) => {
        const isSelected = selected.includes(it.key);
        return (
          <TouchableOpacity
            key={it.key}
            onPress={() => onToggle(it.key)}
            activeOpacity={0.8}
            style={[styles.card, isSelected && styles.cardSelected]}>
            <View style={[styles.iconCircle, { backgroundColor: it.iconBg }]}>
              <Text style={[styles.glyph, { color: it.iconColor }]}>{it.glyph}</Text>
            </View>
            <Text style={styles.label}>{it.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: {
    width: '48%',
    minHeight: 132,
    borderRadius: 18,
    backgroundColor: ob.row,
    padding: 16,
    marginBottom: 12,
    justifyContent: 'center',
  },
  cardSelected: {
    backgroundColor: ob.selectedTeal,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  glyph: { fontSize: 20 },
  label: { fontSize: 14, fontWeight: '600', color: ob.text, lineHeight: 19 },
});
