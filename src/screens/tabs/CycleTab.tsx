import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors, radius, spacing, useTheme } from '../../theme';
import {
  currentPhase,
  cycleDayFor,
  daysUntilNextPeriod,
  fertileWindow,
  PMS_DAYS,
} from '../../cycle';
import { UserProfile } from '../../store';
import { getLogs } from '../../api';
import { CycleInsights, getCycleInsights } from '../../groq';

type Props = {
  profile: UserProfile;
  onOpenChat?: () => void;
};

/** Day 1 → 0%, day cycleLength → just under 100%. */
function pctForDay(day: number, cycleLength: number): number {
  return ((day - 1) / cycleLength) * 100;
}

export function CycleTab({ profile, onOpenChat }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [today] = useState(() => new Date());
  const todayDay = cycleDayFor(profile, today);

  const daysLeft = daysUntilNextPeriod(profile, today);
  const phase = currentPhase(profile, today);
  const dateLabel = today.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
  const [weekday, ...rest] =
    dateLabel.split(', ').length > 1 ? dateLabel.split(', ') : [dateLabel];

  const { start: fertileStart, end: fertileEnd } = fertileWindow(profile);
  const cycleLength = profile.cycleLength;

  const periodPct = { left: 0, width: pctForDay(profile.periodLength + 1, cycleLength) };
  const fertilePct = {
    left: pctForDay(fertileStart, cycleLength),
    width: pctForDay(fertileEnd + 1, cycleLength) - pctForDay(fertileStart, cycleLength),
  };
  // PMS is the tail of the cycle, immediately before it rolls back into the next
  // period — always runs right up to the end of the bar.
  const pmsStartPct = pctForDay(cycleLength - PMS_DAYS + 1, cycleLength);
  const pmsPct = { left: pmsStartPct, width: 100 - pmsStartPct };
  const todayPct = pctForDay(todayDay, cycleLength);

  const [insights, setInsights] = useState<CycleInsights | null>(null);
  const [insightsError, setInsightsError] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const recentLogs = profile.userId
          ? (await getLogs(profile.userId)).logs
          : [];
        const result = await getCycleInsights({
          profile,
          phaseKey: phase.key,
          cycleDay: todayDay,
          daysUntilNextPeriod: daysLeft,
          recentLogs,
        });
        if (cancelled) return;
        setInsights(result);
        setInsightsError(false);
      } catch (err) {
        if (cancelled) return;
        console.warn('getCycleInsights failed:', err);
        setInsightsError(true);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.userId, phase.key, todayDay]);

  return (
    <View style={styles.root}>
      <View style={styles.phaseCard}>
        <Text style={styles.dateLine}>
          <Text style={styles.dateBold}>{weekday},</Text>
          {rest.length ? ` ${rest.join(', ')}` : ''}
        </Text>
        <Text style={styles.headline}>
          {daysLeft} days until your next period
        </Text>
        <TouchableOpacity onPress={onOpenChat} activeOpacity={0.7}>
          <Text style={styles.phaseLink}>About the {phase.key} phase</Text>
        </TouchableOpacity>

        <View style={styles.barOuter}>
          <View style={styles.track}>
            <View
              style={[
                styles.segment,
                { left: `${pmsPct.left}%`, width: `${pmsPct.width}%`, backgroundColor: colors.periodSoft },
              ]}
            />
            <View
              style={[
                styles.segment,
                { left: `${fertilePct.left}%`, width: `${fertilePct.width}%`, backgroundColor: colors.fertile },
              ]}
            />
            <View
              style={[
                styles.segment,
                { left: `${periodPct.left}%`, width: `${periodPct.width}%`, backgroundColor: colors.period },
              ]}
            />
          </View>

          <View style={[styles.todayMarker, { left: `${todayPct}%` }]}>
            <View style={[styles.todayDotOuter, { borderColor: colors.lilac }]} />
          </View>
        </View>

        <View style={styles.dayBadgeRow}>
          <Text style={styles.dayBadgeLabel}>Day</Text>
          <Text style={styles.dayBadgeValue}>{todayDay}</Text>
          <Text style={styles.dayBadgeOf}>of {cycleLength}</Text>
        </View>

        <View style={styles.legendRow}>
          <LegendDot color={colors.period} label="Period" styles={styles} />
          <LegendDot color={colors.fertile} label="Fertile · ovulation" styles={styles} />
          <LegendDot color={colors.periodSoft} label="PMS" styles={styles} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.moodOuter}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onOpenChat}
            style={styles.moodPill}
          >
            <View style={styles.moodAvatar}>
              <Image
                source={require('../../assets/mascot/mascot-happy.png')}
                style={styles.moodAvatarImg}
              />
            </View>
            <Text style={styles.moodText}>How do you feel today?</Text>
            <Text style={styles.moodChevron}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.insightsOuter}>
          {insightsError && !insights ? (
            <View style={styles.insightsCard}>
              <Text style={styles.phaseTitle}>{phase.label}</Text>
              <Text style={styles.summary}>
                Personalized insights aren't available right now — check your
                connection. In general, this phase usually means {phase.note}.
              </Text>
            </View>
          ) : !insights ? (
            <View style={[styles.insightsCard, styles.insightsLoading]}>
              <ActivityIndicator color={colors.lilac} />
              <Text style={styles.loadingLabel}>Reading your recent logs…</Text>
            </View>
          ) : (
            <View style={styles.insightsCard}>
              <Text style={styles.phaseTitle}>{insights.phaseTitle}</Text>

              <View style={styles.hormoneStrip}>
                <HormoneBadge
                  label="FSH"
                  value={insights.hormones.fsh}
                  color={colors.amber}
                  colors={colors}
                />
                <HormoneBadge
                  label="LH"
                  value={insights.hormones.lh}
                  color={colors.blush}
                  colors={colors}
                />
                <HormoneBadge
                  label="PG"
                  value={insights.hormones.pg}
                  color={colors.mint}
                  colors={colors}
                />
                <HormoneBadge
                  label="E2"
                  value={insights.hormones.e2}
                  color={colors.lilac}
                  colors={colors}
                />
              </View>

              <Text style={styles.summary}>{insights.summary}</Text>

              <Text style={styles.sectionHeader}>Common Experiences</Text>
              {insights.commonExperiences.map((exp, i) => (
                <View key={i} style={styles.bulletRow}>
                  <Text style={styles.bulletDot}>•</Text>
                  <Text style={styles.bulletText}>{exp}</Text>
                </View>
              ))}

              <TouchableOpacity
                onPress={() => setMoreOpen(o => !o)}
                activeOpacity={0.7}
                style={styles.moreRow}
              >
                <Text style={styles.moreLabel}>
                  More on {phase.label.toLowerCase()}
                </Text>
                <Text style={styles.moreChevron}>{moreOpen ? '⌃' : '›'}</Text>
              </TouchableOpacity>
              {moreOpen ? (
                <Text style={styles.moreBody}>{insights.morePhaseInfo}</Text>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function LegendDot({ color, label, styles }: { color: string; label: string; styles: any }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function HormoneBadge({
  label,
  value,
  color,
  colors,
}: {
  label: string;
  value: string;
  color: string;
  colors: Colors;
}) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          marginBottom: 4,
          backgroundColor: color,
        }}
      />
      <Text
        style={{ fontSize: 10.5, color: colors.textFaint, fontWeight: '700' }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: 12.5,
          color: colors.ink,
          fontWeight: '600',
          marginTop: 1,
        }}
      >
        {value}
      </Text>
    </View>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1 },
    body: { paddingBottom: 140, alignItems: 'center' },
    phaseCard: {
      marginTop: spacing.lg,
      marginHorizontal: spacing.lg,
      marginBottom: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.xl,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
    },
    dateLine: { fontSize: 13, color: colors.textMuted, marginBottom: 10 },
    dateBold: { color: colors.ink, fontWeight: '700' },
    headline: {
      fontSize: 19,
      fontWeight: '700',
      color: colors.ink,
      textAlign: 'center',
      letterSpacing: -0.3,
    },
    phaseLink: {
      fontSize: 13,
      color: colors.lilac,
      fontWeight: '600',
      marginTop: 8,
    },
    barOuter: {
      width: '100%',
      marginTop: spacing.xl,
      paddingTop: 14,
      paddingBottom: 6,
    },
    track: {
      width: '100%',
      height: 14,
      borderRadius: radius.pill,
      backgroundColor: colors.track,
      overflow: 'hidden',
    },
    segment: {
      position: 'absolute',
      top: 0,
      bottom: 0,
    },
    todayMarker: {
      position: 'absolute',
      // barOuter's paddingTop (14) pushes the track down, but absolute
      // children measure `top` from the padding edge, not the content edge —
      // so this must add that padding back in to land centered on the track.
      top: 11,
      marginLeft: -13,
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayDotOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 3,
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 3,
      shadowOffset: { width: 0, height: 1 },
      elevation: 3,
    },
    dayBadgeRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginTop: spacing.sm,
    },
    dayBadgeLabel: { fontSize: 13, color: colors.textFaint, marginRight: 4 },
    dayBadgeValue: {
      fontSize: 18,
      color: colors.ink,
      fontWeight: '700',
    },
    legendRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      marginTop: spacing.md,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: spacing.lg,
      marginBottom: 4,
    },
    legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    legendText: { fontSize: 11.5, color: colors.textMuted },
    dayBadgeOf: { fontSize: 12.5, color: colors.textFaint, marginLeft: 4 },
    moodOuter: { width: '100%', paddingHorizontal: spacing.lg },
    moodPill: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
      backgroundColor: colors.apricot,
      borderRadius: radius.pill,
      paddingVertical: 14,
      paddingHorizontal: 14,
    },
    moodAvatar: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: 'rgba(0,0,0,0.15)',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    moodText: { flex: 1, fontSize: 14.5, fontWeight: '700', color: '#FFFFFF' },
    moodChevron: { fontSize: 20, color: '#FFFFFF', marginLeft: 8 },
    moodAvatarImg: { width: 24, height: 24, borderRadius: 12 },

    insightsOuter: {
      width: '100%',
      paddingHorizontal: spacing.lg,
      marginTop: spacing.lg,
    },
    insightsCard: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    insightsLoading: { alignItems: 'center', paddingVertical: spacing.xl },
    loadingLabel: {
      fontSize: 12.5,
      color: colors.textMuted,
      marginTop: spacing.sm,
    },
    phaseTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    phaseTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
    hormoneStrip: {
      flexDirection: 'row',
      backgroundColor: colors.cardAlt,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      marginBottom: spacing.md,
    },
    summary: {
      fontSize: 13.5,
      color: colors.textMuted,
      lineHeight: 20,
      marginBottom: spacing.md,
    },
    exploreHint: { fontSize: 12, color: colors.textFaint, fontStyle: 'italic' },
    sectionHeader: {
      fontSize: 13,
      fontWeight: '700',
      color: colors.ink,
      marginBottom: spacing.sm,
    },
    bulletRow: { flexDirection: 'row', marginBottom: 6 },
    bulletDot: {
      fontSize: 13,
      color: colors.lilac,
      marginRight: 8,
      lineHeight: 19,
    },
    bulletText: {
      flex: 1,
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 19,
    },
    moreRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: spacing.sm,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    moreLabel: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
    moreChevron: { fontSize: 16, color: colors.lilac },
    moreBody: {
      fontSize: 13,
      color: colors.textMuted,
      lineHeight: 19,
      marginTop: spacing.sm,
    },
  });
}
