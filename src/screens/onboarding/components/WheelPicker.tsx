import { useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { ob } from '../palette';

const ITEM_HEIGHT = 44;
const VISIBLE_COUNT = 7;
const HALF = Math.floor(VISIBLE_COUNT / 2);

type Props = {
  items: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
};

export function WheelPicker({ items, selectedIndex, onChange }: Props) {
  // Capture the initial index once; contentOffset only applies at mount,
  // so re-renders from onChange must not fight the user's live scroll.
  const initialIndex = useRef(selectedIndex).current;
  const scrollY = useRef(new Animated.Value(initialIndex * ITEM_HEIGHT)).current;

  const handleEnd = (e: any) => {
    const y = e.nativeEvent.contentOffset.y;
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(y / ITEM_HEIGHT)));
    onChange(idx);
  };

  return (
    <View style={[styles.container, { height: ITEM_HEIGHT * VISIBLE_COUNT }]}>
      <View
        pointerEvents="none"
        style={[
          styles.pill,
          { top: ITEM_HEIGHT * HALF, height: ITEM_HEIGHT },
        ]}
      />
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        contentOffset={{ x: 0, y: initialIndex * ITEM_HEIGHT }}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
        })}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleEnd}
        onScrollEndDrag={handleEnd}
        contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * HALF }}>
        {items.map((label, i) => {
          const inputRange = [
            (i - 2) * ITEM_HEIGHT,
            (i - 1) * ITEM_HEIGHT,
            i * ITEM_HEIGHT,
            (i + 1) * ITEM_HEIGHT,
            (i + 2) * ITEM_HEIGHT,
          ];
          const opacity = scrollY.interpolate({
            inputRange,
            outputRange: [0.15, 0.4, 1, 0.4, 0.15],
            extrapolate: 'clamp',
          });
          const scale = scrollY.interpolate({
            inputRange,
            outputRange: [0.8, 0.88, 1, 0.88, 0.8],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View
              key={label + i}
              style={[
                styles.item,
                { height: ITEM_HEIGHT, opacity, transform: [{ scale }] },
              ]}>
              <Text style={styles.itemText}>{label}</Text>
            </Animated.View>
          );
        })}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', width: '100%' },
  pill: {
    position: 'absolute',
    left: 8,
    right: 8,
    borderRadius: ITEM_HEIGHT / 2,
    backgroundColor: ob.row,
  },
  item: { alignItems: 'center', justifyContent: 'center' },
  itemText: { fontSize: 17, color: ob.text, fontWeight: '600' },
});
