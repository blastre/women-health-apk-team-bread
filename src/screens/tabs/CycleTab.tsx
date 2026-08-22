import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors, radius, spacing, useTheme } from '../../theme';
import { RingProgress } from '../../components/RingProgress';
import { currentPhase, cycleDayFor, daysUntilNextPeriod } from '../../cycle';
import { UserProfile } from '../../store';

type Props = {
  profile: UserProfile;
  onOpenChat?: () => void;
};

export function CycleTab({ profile, onOpenChat }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const today = new Date();
  const daysLeft = daysUntilNextPeriod(profile, today);
  const phase = currentPhase(profile, today);
  const day = cycleDayFor(profile, today);

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <View style={styles.ringWrap}>
        <RingProgress
          size={260}
          thickness={13}
          segments={[
            { start: 0, end: 64, color: colors.blush },
            { start: 141, end: 219, color: colors.mint },
          ]}
          indicatorAngle={(day / profile.cycleLength) * 360}>
          <Text style={styles.dayTag}>DAY {day}</Text>
          <Text style={styles.bigDays}>{daysLeft} days</Text>
          <Text style={styles.subCaption}>until your next period</Text>
        </RingProgress>
      </View>

      <View style={styles.phasePillRow}>
        <View style={styles.phasePill}>
          <Text style={styles.phaseText}>
            {phase.label} · {phase.note}
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <TouchableOpacity activeOpacity={0.85} onPress={onOpenChat} style={styles.card}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>How are you feeling today?</Text>
            <Text style={styles.cardSub}>30 seconds · improves your predictions</Text>
          </View>
          <View style={styles.chevron}>
            <Text style={styles.chevronText}>›</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenChat}
          style={[styles.card, { marginTop: spacing.md }]}>
          <View style={styles.dotApricot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Iron looks low for this phase</Text>
            <Text style={styles.cardBody}>
              From your 12 Aug blood panel. Tap to see what Luna suggests.
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenChat}
          style={[styles.askLunaCard, { marginTop: spacing.md }]}>
          <View style={styles.lunaDot} />
          <View style={{ flex: 1 }}>
            <Text style={styles.askLunaLabel}>ASK LUNA</Text>
            <Text style={styles.askLunaText}>Anything on your mind? Text or hold to speak.</Text>
          </View>
          <View style={styles.chevronGhost}>
            <Text style={styles.chevronGhostText}>›</Text>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    body: { paddingTop: spacing.md, paddingBottom: 120 },
    ringWrap: { alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.md },
    dayTag: {
      fontSize: 10.5,
      color: colors.textFaint,
      letterSpacing: 1.6,
      marginBottom: 6,
      fontWeight: '600',
    },
    bigDays: {
      fontSize: 40,
      fontWeight: '600',
      color: colors.ink,
      letterSpacing: -0.8,
    },
    subCaption: { fontSize: 13, color: colors.textMuted, marginTop: 6 },
    phasePillRow: { alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.sm },
    phasePill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.lilacSoft,
    },
    phaseText: {
      fontSize: 12.5,
      color: colors.lilac,
      fontWeight: '600',
    },
    card: {
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
    },
    cardTitle: {
      fontSize: 14.5,
      fontWeight: '600',
      color: colors.ink,
      marginBottom: 4,
    },
    cardSub: { fontSize: 12.5, color: colors.textMuted },
    cardBody: { fontSize: 12.5, color: colors.textMuted, lineHeight: 18 },
    dotApricot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.apricot,
      marginRight: 12,
      marginTop: 8,
    },
    chevron: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.blushSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 10,
    },
    chevronText: { color: colors.blush, fontSize: 18, marginTop: -3, fontWeight: '600' },
    askLunaCard: {
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.lilacSoft,
      flexDirection: 'row',
      alignItems: 'center',
    },
    lunaDot: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.lilac,
      marginRight: 12,
    },
    askLunaLabel: {
      fontSize: 10.5,
      color: colors.lilac,
      fontWeight: '700',
      letterSpacing: 1.2,
      marginBottom: 3,
    },
    askLunaText: { fontSize: 13, color: colors.ink },
    chevronGhost: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chevronGhostText: { color: colors.lilac, fontSize: 18, marginTop: -3, fontWeight: '600' },
  });
}
