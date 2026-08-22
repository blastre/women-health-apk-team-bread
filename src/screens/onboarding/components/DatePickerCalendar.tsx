import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ob } from '../palette';
import { ymd } from '../../../cycle';

type Props = {
  year: number;
  month: number; // 0-based
  selected: string | null;
  onSelectDate: (ymdStr: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
};

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function DatePickerCalendar({
  year,
  month,
  selected,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
}: Props) {
  const first = new Date(year, month, 1);
  const startDow = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const today = new Date();
  const todayKey = ymd(today);

  const cells: Array<{ day: number; key: string } | null> = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, key: ymd(new Date(year, month, d)) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View>
      <View style={styles.headerRow}>
        <Text style={styles.monthLabel}>{monthLabel}</Text>
        <View style={styles.navGroup}>
          <TouchableOpacity onPress={onPrevMonth} style={styles.navBtn}>
            <Text style={styles.navArrow}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onNextMonth} style={styles.navBtn}>
            <Text style={styles.navArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dowRow}>
        {WEEKDAYS.map((d) => (
          <Text key={d} style={styles.dowText}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {cells.map((cell, i) => {
          if (!cell) return <View key={i} style={styles.cellWrap} />;
          const isSelected = cell.key === selected;
          const isToday = cell.key === todayKey;
          const isFuture = cell.key > todayKey;
          return (
            <View key={i} style={styles.cellWrap}>
              <TouchableOpacity
                disabled={isFuture}
                onPress={() => onSelectDate(cell.key)}
                style={[styles.cell, isSelected && styles.cellSelected]}>
                <Text
                  style={[
                    styles.cellText,
                    isSelected && styles.cellTextSelected,
                    isFuture && styles.cellTextDisabled,
                    isToday && !isSelected && styles.cellTextToday,
                  ]}>
                  {cell.day}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthLabel: { fontSize: 17, fontWeight: '700', color: ob.text },
  navGroup: { flexDirection: 'row' },
  navBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  navArrow: { fontSize: 20, color: ob.link },
  dowRow: { flexDirection: 'row', marginBottom: 6 },
  dowText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10.5,
    color: ob.textFaint,
    letterSpacing: 0.4,
    fontWeight: '600',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cellWrap: { width: '14.285%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  cell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSelected: { backgroundColor: ob.red },
  cellText: { fontSize: 15, color: ob.text },
  cellTextSelected: { color: '#FFFFFF', fontWeight: '700' },
  cellTextDisabled: { color: ob.textFaint },
  cellTextToday: { color: ob.link, fontWeight: '700' },
});
