import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, radius, spacing, useTheme } from '../../theme';
import { Card } from '../../components/Card';

export function InsightsTab() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <Text style={styles.h1}>This week</Text>
      <Text style={styles.paragraph}>
        Three things worth your attention. Everything else looks steady.
      </Text>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>Sleep dips before your period</Text>
          <View style={[styles.badge, { backgroundColor: colors.lilac }]} />
        </View>
        <View style={styles.barsRow}>
          {[
            { h: 0.74, dip: false },
            { h: 0.82, dip: false },
            { h: 0.9, dip: false },
            { h: 0.78, dip: false },
            { h: 0.58, dip: true },
            { h: 0.46, dip: true },
            { h: 0.52, dip: true },
          ].map((b, i) => (
            <View
              key={i}
              style={[
                styles.bar,
                { height: 60 * b.h, backgroundColor: b.dip ? colors.lilac : colors.track },
              ]}
            />
          ))}
        </View>
        <Text style={styles.cardBody}>
          You lose about 50 minutes a night in the four days before bleeding starts. An earlier
          wind-down on those days helps most people.
        </Text>
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowStart}>
          <View style={[styles.bulletDot, { backgroundColor: colors.apricot }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Eat for low iron this fortnight</Text>
            <Text style={styles.cardBody}>
              Pair iron-rich food with vitamin C, and keep tea away from meals. Luna drafted a week
              of meals from what you already cook.
            </Text>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.chipSolid}>
                <Text style={styles.chipSolidText}>See the plan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.chipGhost}>
                <Text style={styles.chipGhostText}>Not now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Card>

      <Card style={{ marginTop: spacing.md }}>
        <View style={styles.rowStart}>
          <View style={[styles.bulletDot, { backgroundColor: colors.lilac }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Cycle length shifted twice this quarter</Text>
            <Text style={styles.cardBody}>
              Still within normal range. If it happens again next month, worth mentioning at your
              next visit.
            </Text>
          </View>
        </View>
      </Card>

      <Text style={styles.footNote}>
        Every insight shows the data and guidance behind it. Tap any card to see the reasoning.
      </Text>
    </ScrollView>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    body: { padding: spacing.lg, paddingBottom: 120 },
    h1: { fontSize: 24, fontWeight: '700', color: colors.ink, letterSpacing: -0.3 },
    paragraph: { fontSize: 14, color: colors.textMuted, lineHeight: 20, marginTop: 4 },
    cardTitle: { fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 6 },
    cardBody: { fontSize: 13, color: colors.textMuted, lineHeight: 18 },
    rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    rowStart: { flexDirection: 'row', alignItems: 'flex-start' },
    bulletDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6, marginRight: spacing.md },
    badge: { width: 10, height: 10, borderRadius: 5 },
    barsRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      height: 60,
      marginVertical: spacing.md,
    },
    bar: {
      flex: 1,
      borderTopLeftRadius: 5,
      borderTopRightRadius: 5,
      marginHorizontal: 3,
      minWidth: 18,
    },
    actionRow: { flexDirection: 'row', marginTop: spacing.md },
    chipSolid: {
      backgroundColor: colors.cardAlt,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      marginRight: 8,
    },
    chipSolidText: { fontSize: 13, color: colors.ink, fontWeight: '500' },
    chipGhost: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
    },
    chipGhostText: { fontSize: 13, color: colors.textMuted },
    footNote: {
      fontSize: 11,
      color: colors.textFaint,
      marginTop: spacing.lg,
      textAlign: 'center',
    },
  });
}
