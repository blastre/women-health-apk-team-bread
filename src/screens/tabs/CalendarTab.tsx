import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { Colors, spacing, useTheme } from '../../theme';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { dayInfo, DayInfo, monthGrid, monthLabel, ymd } from '../../cycle';
import { UserProfile } from '../../store';

type Props = {
  profile: UserProfile;
  actualPeriods?: string[];
  onLogPeriod?: () => void;
};

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarTab({ profile, actualPeriods = [], onLogPeriod }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const cells = monthGrid(year, month);
  const weeks = useMemo(() => {
    const out: Date[][] = [];
    for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
    return out;
  }, [cells]);
  const todayKey = ymd(today);

  const prev = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else setMonth(month - 1);
  };
  const next = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else setMonth(month + 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={prev} style={styles.navBtn} accessibilityLabel="Previous month">
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>{monthLabel(year, month)}</Text>
        <TouchableOpacity onPress={next} style={styles.navBtn} accessibilityLabel="Next month">
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dowRow}>
        {WEEKDAYS.map((d, i) => (
          <Text key={i} style={styles.dowText}>
            {d}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((week, wi) => {
          const cats = week.map(d => categoryOf(dayInfo(profile, d, actualPeriods)));
          const segs = rowSegments(cats);
          return (
            <View key={wi} style={styles.weekRow}>
              {week.map((d, i) => {
                const cat = cats[i];
                const inMonth = d.getMonth() === month;
                const isToday = ymd(d) === todayKey;
                const style = pillStyleFor(cat, segs[i], colors);
                return (
                  <View key={i} style={styles.cellWrap}>
                    <View style={[styles.cell, style.bg]}>
                      {cat === 'pms' && <Feather name="cloud" size={12} color={colors.textFaint} style={styles.cloudIcon} />}
                      {cat === 'ovulation' && <View style={styles.ovulationDot} />}
                      <Text
                        style={[
                          styles.cellText,
                          style.text,
                          !inMonth && styles.cellTextFaded,
                          isToday && styles.cellToday,
                        ]}>
                        {d.getDate()}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>

      <View style={styles.legendRow}>
        <Legend color={colors.period} label="Period" styles={styles} />
        <Legend color={colors.fertile} label="Fertile · ovulation" styles={styles} />
        <Legend icon="cloud" label="PMS" styles={styles} colors={colors} />
      </View>

      <Card style={{ marginTop: spacing.lg }}>
        <View style={styles.statsGrid}>
          <StatCell label="Avg cycle" value={String(profile.cycleLength)} unit="days" styles={styles} />
          <StatCell label="Avg period" value={String(profile.periodLength)} unit="days" styles={styles} />
          <StatCell label="Variation" value="±2" unit="days" styles={styles} />
          <StatCell label="Regularity" value="Typical" styles={styles} />
        </View>
      </Card>

      <Button label="Log period" onPress={onLogPeriod} style={{ marginTop: spacing.lg }} />
    </ScrollView>
  );
}

function StatCell({ label, value, unit, styles }: any) {
  return (
    <View style={styles.statCell}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
        <Text style={styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </View>
    </View>
  );
}

function Legend({ color, icon, label, styles, colors }: any) {
  return (
    <View style={styles.legendItem}>
      {icon ? (
        <Feather name={icon} size={12} color={colors.textFaint} style={{ marginRight: 6 }} />
      ) : (
        <View style={[styles.legendDot, { backgroundColor: color }]} />
      )}
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

type DayCategory = 'period' | 'predicted' | 'fertile' | 'ovulation' | 'pms' | 'none';

/** Ovulation and PMS always render as isolated single cells so their icon reads clearly. */
const PILL_CATEGORIES: DayCategory[] = ['period', 'predicted', 'fertile'];

function categoryOf(info: DayInfo): DayCategory {
  if (info.isOvulation) return 'ovulation';
  if (info.isPeriod) return 'period';
  if (info.isPredictedPeriod) return 'predicted';
  if (info.isFertile) return 'fertile';
  if (info.isPMS) return 'pms';
  return 'none';
}

type Segment = { isStart: boolean; isEnd: boolean };

/** Joins consecutive same-category days within a week into one rounded pill. */
function rowSegments(cats: DayCategory[]): Segment[] {
  return cats.map((cat, i) => {
    if (!PILL_CATEGORIES.includes(cat)) return { isStart: true, isEnd: true };
    const prevSame = i > 0 && cats[i - 1] === cat;
    const nextSame = i < cats.length - 1 && cats[i + 1] === cat;
    return { isStart: !prevSame, isEnd: !nextSame };
  });
}

const PILL_CAP = 18;

/**
 * Outline-style pill: a colored border traces the whole joined run (only the
 * outer edges get left/right border so interior cells don't show seams), with
 * a soft tint fill. Reads as a vibrant boundary rather than a flat color
 * block, and holds up in both light and dark themes since the border uses
 * the vivid theme color while the fill stays a pale/translucent tint.
 */
function pillStyleFor(cat: DayCategory, seg: Segment, colors: Colors) {
  const cap = {
    borderTopLeftRadius: seg.isStart ? PILL_CAP : 0,
    borderBottomLeftRadius: seg.isStart ? PILL_CAP : 0,
    borderTopRightRadius: seg.isEnd ? PILL_CAP : 0,
    borderBottomRightRadius: seg.isEnd ? PILL_CAP : 0,
  };
  const outline = (borderColor: string, width: number) => ({
    borderColor,
    borderTopWidth: width,
    borderBottomWidth: width,
    borderLeftWidth: seg.isStart ? width : 0,
    borderRightWidth: seg.isEnd ? width : 0,
  });
  if (cat === 'period')
    return {
      bg: [{ backgroundColor: colors.periodSoft }, outline(colors.period, 2), cap],
      text: { color: colors.period, fontWeight: '700' as const },
    };
  if (cat === 'predicted')
    return {
      bg: [{ backgroundColor: 'transparent' }, outline(colors.period, 1.5), cap],
      text: { color: colors.period, fontWeight: '600' as const },
    };
  if (cat === 'fertile')
    return {
      bg: [{ backgroundColor: colors.fertileSoft }, outline(colors.fertile, 2), cap],
      text: { color: colors.fertile, fontWeight: '700' as const },
    };
  if (cat === 'ovulation')
    return { bg: { backgroundColor: colors.fertile }, text: { color: '#FFFFFF', fontWeight: '700' as const } };
  return { bg: { backgroundColor: 'transparent' }, text: { color: colors.ink } };
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    body: { padding: spacing.lg, paddingBottom: 120 },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.md,
    },
    monthTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.ink,
      flex: 1,
      textAlign: 'center',
    },
    navBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
    navArrow: { fontSize: 22, color: colors.textMuted },
    dowRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 8 },
    dowText: {
      flex: 1,
      textAlign: 'center',
      color: colors.textFaint,
      fontSize: 11,
      letterSpacing: 1,
    },
    grid: {},
    weekRow: { flexDirection: 'row' },
    cellWrap: { width: '14.285%', aspectRatio: 1, paddingVertical: 3 },
    cell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cellText: { fontSize: 13 },
    cellTextFaded: { opacity: 0.4 },
    cellToday: { textDecorationLine: 'underline' },
    cloudIcon: { marginBottom: 1 },
    ovulationDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: '#FFFFFF',
      marginBottom: 2,
    },
    legendRow: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      marginTop: spacing.md,
      flexWrap: 'wrap',
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: spacing.lg,
      marginBottom: 4,
    },
    legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    legendText: { fontSize: 11, color: colors.textMuted },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    statCell: { width: '50%', paddingVertical: spacing.sm },
    statLabel: { fontSize: 12, color: colors.textMuted },
    statValue: { fontSize: 22, fontWeight: '700', color: colors.ink },
    statUnit: { fontSize: 12, color: colors.textMuted },
  });
}
