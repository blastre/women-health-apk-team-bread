import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, useTheme } from '../theme';

export type TabKey = 'cycle' | 'calendar' | 'insights' | 'me';

type Props = {
  active: TabKey;
  onChange: (k: TabKey) => void;
  onPlusPress: () => void;
};

export function TabBar({ active, onChange, onPlusPress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.bar,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}>
        <TabItem k="cycle" label="Cycle" active={active} onChange={onChange} icon="circle" colors={colors} />
        <TabItem k="calendar" label="Calendar" active={active} onChange={onChange} icon="square" colors={colors} />
        <View style={styles.centerSlot}>
          <TouchableOpacity
            style={[styles.plus, { backgroundColor: colors.ink }]}
            onPress={onPlusPress}
            activeOpacity={0.85}
            accessibilityLabel="Log entry">
            <Text style={[styles.plusText, { color: colors.bg }]}>+</Text>
          </TouchableOpacity>
        </View>
        <TabItem k="insights" label="Insights" active={active} onChange={onChange} icon="beaker" colors={colors} />
        <TabItem k="me" label="Me" active={active} onChange={onChange} icon="dot" colors={colors} />
      </View>
    </View>
  );
}

function TabItem({
  k,
  label,
  active,
  onChange,
  icon,
  colors,
}: {
  k: TabKey;
  label: string;
  active: TabKey;
  onChange: (k: TabKey) => void;
  icon: 'circle' | 'square' | 'beaker' | 'dot';
  colors: Colors;
}) {
  const isActive = active === k;
  const tint = isActive ? colors.lilac : colors.textFaint;
  return (
    <TouchableOpacity style={styles.item} onPress={() => onChange(k)} activeOpacity={0.7}>
      <View style={styles.iconWrap}>
        {icon === 'circle' && (
          <View style={[styles.iconCircle, { borderColor: tint }]} />
        )}
        {icon === 'square' && (
          <View style={[styles.iconSquare, { borderColor: tint }]} />
        )}
        {icon === 'beaker' && (
          <View style={[styles.iconBeaker, { borderColor: tint }]} />
        )}
        {icon === 'dot' && (
          <View
            style={[
              styles.iconDot,
              { backgroundColor: isActive ? colors.lilac : colors.track },
            ]}
          />
        )}
      </View>
      <Text style={[styles.itemLabel, { color: tint }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: 12,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    borderRadius: 26,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
    alignItems: 'center',
  },
  item: { flex: 1, alignItems: 'center' },
  iconWrap: { height: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 5 },
  iconCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 2.2 },
  iconSquare: { width: 18, height: 18, borderRadius: 5, borderWidth: 2.2 },
  iconBeaker: {
    width: 16,
    height: 18,
    borderRadius: 4,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderWidth: 2.2,
  },
  iconDot: { width: 16, height: 16, borderRadius: 8 },
  itemLabel: { fontSize: 10.5, fontWeight: '500' },
  centerSlot: { width: 56, alignItems: 'center', justifyContent: 'center' },
  plus: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusText: { fontSize: 26, marginTop: -3, fontWeight: '300' },
});
