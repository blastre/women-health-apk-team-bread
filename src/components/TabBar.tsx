import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../theme';

export type TabKey = 'cycle' | 'calendar' | 'insights' | 'chat';

type Props = {
  active: TabKey;
  onChange: (k: TabKey) => void;
  onTrackPress: () => void;
};

// wrap.bottom (12) + bar vertical padding (10*2) + icon(22)+margin(4)+label(~13) + a little buffer
export const TAB_BAR_HEIGHT = 90;

export function TabBar({ active, onChange, onTrackPress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TabItem k="cycle" label="Cycle" active={active} onChange={onChange} icon="ring" colors={colors} />
        <TabItem k="calendar" label="Calendar" active={active} onChange={onChange} icon="calendar" colors={colors} />

        <TouchableOpacity style={styles.item} onPress={onTrackPress} activeOpacity={0.85}>
          <View style={[styles.trackCapsule, { backgroundColor: colors.accentDark }]}>
            <Text style={styles.trackPlus}>+</Text>
          </View>
          <Text style={[styles.itemLabel, { color: colors.textFaint }]}>Track</Text>
        </TouchableOpacity>

        <TabItem
          k="insights"
          label="Analysis"
          active={active}
          onChange={onChange}
          icon="pulse"
          colors={colors}
          badge
        />
        <TabItem k="chat" label="Chat" active={active} onChange={onChange} icon="chat" colors={colors} />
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
  badge,
}: {
  k: TabKey;
  label: string;
  active: TabKey;
  onChange: (k: TabKey) => void;
  icon: 'ring' | 'calendar' | 'pulse' | 'chat';
  colors: any;
  badge?: boolean;
}) {
  const isActive = active === k;
  const tint = isActive ? colors.lilac : colors.textFaint;
  return (
    <TouchableOpacity style={styles.item} onPress={() => onChange(k)} activeOpacity={0.7}>
      <View style={styles.iconWrap}>
        {icon === 'ring' && (
          <View style={[styles.iconCircle, { borderColor: tint }]}>
            <View style={[styles.iconDot, { backgroundColor: tint }]} />
          </View>
        )}
        {icon === 'calendar' && <View style={[styles.iconSquare, { borderColor: tint }]} />}
        {icon === 'pulse' && (
          <>
            <View style={[styles.iconSquareSm, { borderColor: tint }]} />
            {badge ? <View style={[styles.badgeDot, { backgroundColor: colors.lilac }]} /> : null}
          </>
        )}
        {icon === 'chat' && (
          <Image
            source={require('../assets/mascot/mascot-wave.png')}
            style={[styles.chatMascot, !isActive && styles.chatMascotDim]}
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
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    borderRadius: 28,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  item: { flex: 1, alignItems: 'center' },
  iconWrap: { height: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  iconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconDot: { width: 4, height: 4, borderRadius: 2 },
  iconSquare: { width: 17, height: 17, borderRadius: 4, borderWidth: 2 },
  iconSquareSm: { width: 16, height: 16, borderRadius: 4, borderWidth: 2 },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chatMascot: { width: 22, height: 22, borderRadius: 11 },
  chatMascotDim: { opacity: 0.45 },
  itemLabel: { fontSize: 10.5, fontWeight: '600' },
  trackCapsule: {
    width: 40,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  trackPlus: { fontSize: 18, color: '#FFFFFF', fontWeight: '400', marginTop: -2 },
});
