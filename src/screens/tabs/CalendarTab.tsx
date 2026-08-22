import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, radius, spacing, useTheme } from '../../theme';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { dayInfo, monthGrid, monthLabel, ymd } from '../../cycle';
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
        {cells.map((d, i) => {
          const info = dayInfo(profile, d, actualPeriods);
          const inMonth = d.getMonth() === month;
          const isToday = ymd(d) === todayKey;
          const style = cellStyle(info, inMonth, colors);
          return (
            <View key={i} style={styles.cellWrap}>
              <View style={[styles.cell, style.bg]}>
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

      <View style={styles.legendRow}>
        <Legend color={colors.period} label="Period" styles={styles} />
        <Legend color={colors.fertile} label="Fertile · ovulation" styles={styles} />
        <Legend color={colors.predicted} label="Predicted" bordered styles={styles} />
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

function Legend({ color, label, bordered, styles }: any) {
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendDot,
          { backgroundColor: color },
          bordered && { borderWidth: 1, borderColor: styles.legendBorderColor },
        ]}
      />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function cellStyle(info: ReturnType<typeof dayInfo>, inMonth: boolean, colors: Colors) {
  if (info.isPeriod)
    return {
      bg: { backgroundColor: colors.period },
      text: { color: '#FFFFFF', fontWeight: '700' as const },
    };
  if (info.isPredictedPeriod)
    return {
      bg: { backgroundColor: colors.periodSoft },
      text: { color: colors.period, fontWeight: '600' as const },
    };
  if (info.isFertile)
    return {
      bg: { backgroundColor: info.isOvulation ? colors.fertile : colors.fertileSoft },
      text: { color: info.isOvulation ? '#FFFFFF' : colors.fertile, fontWeight: '600' as const },
    };
  return {
    bg: { backgroundColor: 'transparent' },
    text: { color: inMonth ? colors.ink : colors.textFaint },
  };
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
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cellWrap: { width: '14.285%', aspectRatio: 1, padding: 3 },
    cell: {
      flex: 1,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cellText: { fontSize: 13 },
    cellTextFaded: { opacity: 0.4 },
    cellToday: { textDecorationLine: 'underline' },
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
    legendBorderColor: colors.border,
    legendText: { fontSize: 11, color: colors.textMuted },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    statCell: { width: '50%', paddingVertical: spacing.sm },
    statLabel: { fontSize: 12, color: colors.textMuted },
    statValue: { fontSize: 22, fontWeight: '700', color: colors.ink },
    statUnit: { fontSize: 12, color: colors.textMuted },
  });
}
