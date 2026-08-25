import { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Colors, radius, spacing, useTheme } from '../theme';
import { UserProfile } from '../store';

type Props = {
  profile: UserProfile;
  onClose: () => void;
  onReset?: () => void;
  onEditOnboarding?: () => void;
};

function modeLabel(status: UserProfile['pregnancyStatus']): string {
  switch (status) {
    case 'pregnant': return 'Pregnancy';
    case 'trying_to_conceive': return 'Trying to Conceive';
    case 'postpartum': return 'Postpartum';
    default: return 'Period Tracking';
  }
}

function bmiValue(heightCm?: number, weightKg?: number): string {
  if (!heightCm || !weightKg) return 'Add height & weight';
  const m = heightCm / 100;
  const bmi = weightKg / (m * m);
  return `${bmi.toFixed(1)} BMI`;
}

export function Profile({ profile, onClose, onReset, onEditOnboarding }: Props) {
  const { colors, theme, toggle } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const initial = (profile.name || 'A').charAt(0).toUpperCase();
  const healthConditions = profile.healthConditions ?? [];
  const conditions = healthConditions.includes('pmos_pcos')
    ? 'PCOS'
    : healthConditions.includes('perimenopause')
    ? 'Menopause'
    : 'Healthy';

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Back">
          <Text style={styles.closeArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>More Menu</Text>
        <View style={styles.closeBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.identityRow}>
          <View style={styles.avatarLg}>
            <Text style={styles.avatarLgText}>{initial}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.meta}>{profile.email ?? `${profile.age} · ${conditions}`}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.modePill} onPress={onEditOnboarding} activeOpacity={0.8}>
          <Text style={styles.modePillLabel}>Mode</Text>
          <View style={styles.modePillValueWrap}>
            <Text style={styles.modePillValue}>{modeLabel(profile.pregnancyStatus)}</Text>
            <Text style={styles.modePillChevron}>›</Text>
          </View>
        </TouchableOpacity>

        <View style={styles.metricsGrid}>
          <MetricCard label="Water today" value="1.6" unit="/ 2.4 L" progress={0.66} tint={colors.mint} styles={styles} />
          <MetricCard label="Sleep, 7-day avg" value="6h 42" unit="−48m" progress={0.48} tint={colors.apricot} styles={styles} colors={colors} />
          <MetricCard label="Steps" value="7,240" progress={0.72} tint={colors.lilac} styles={styles} />
          <MetricCard label="Resting HR" value="64" unit="bpm" progress={0.4} tint={colors.mint} styles={styles} />
        </View>

        <View style={styles.hormoneCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.hormoneTitle}>Hormones this cycle</Text>
            <Text style={styles.hormoneSub}>modelled</Text>
          </View>
          <View style={styles.hormoneChart}>
            <View style={[styles.curveBase, styles.estrogenCurve]} />
            <View style={[styles.curveBase, styles.progesteroneCurve]} />
            <View style={styles.midMark} />
          </View>
          <View style={styles.legendRow}>
            <Legend color={colors.lilac} label="Estrogen" styles={styles} />
            <Legend color={colors.blush} label="Progesterone" styles={styles} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Health profile</Text>
        <View style={styles.listCard}>
          <ListRow label="Cycle & period" value={`${profile.cycleLength}d cycle · ${profile.periodLength}d period`} styles={styles} />
          <Divider styles={styles} />
          <ListRow label="Birth control" value={profile.birthControl || 'None'} styles={styles} />
          <Divider styles={styles} />
          <ListRow label="BMI calculator" value={bmiValue(profile.heightCm, profile.weightKg)} styles={styles} />
          <Divider styles={styles} />
          <ListRow
            label="Health conditions"
            value={profile.goals.length ? profile.goals.map(labelFor).join(', ') : 'None reported'}
            styles={styles}
          />
        </View>

        <Text style={styles.sectionTitle}>App preferences</Text>
        <View style={styles.listCard}>
          <View style={styles.listRow}>
            <View style={styles.listLabelWrap}>
              <Text style={styles.listLabel}>Dark mode</Text>
              <Text style={styles.listSublabel}>
                {theme === 'dark' ? 'Softer nighttime surface' : 'Bright & airy'}
              </Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={toggle}
              trackColor={{ true: colors.lilac, false: colors.track }}
              thumbColor={colors.card}
              ios_backgroundColor={colors.track}
            />
          </View>
          <Divider styles={styles} />
          <ListRow
            label="Customize tracking"
            value={profile.trackPriorities?.length ? `${profile.trackPriorities.length} selected` : ''}
            styles={styles}
          />
          <Divider styles={styles} />
          <ListRow
            label="Reminders and notifications"
            value={profile.reminderEnabled ? profile.reminderTime ?? 'On' : 'Off'}
            styles={styles}
          />
          <Divider styles={styles} />
          <ListRow label="Records & lab reports" value="12" styles={styles} />
          <Divider styles={styles} />
          <ListRow label="Connected devices" value="Watch, scale" styles={styles} />
          <Divider styles={styles} />
          <ListRow label="Privacy & sharing" value="" styles={styles} />
        </View>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => {
            Alert.alert('Reset onboarding?', 'Your profile and logs will be cleared.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Reset', style: 'destructive', onPress: onReset },
            ]);
          }}>
          <Text style={styles.resetText}>Reset onboarding</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Swasthi · v0.1</Text>
      </ScrollView>
    </View>
  );
}

function MetricCard({
  label,
  value,
  unit,
  progress = 0,
  tint,
  styles,
  colors,
}: {
  label: string;
  value: string;
  unit?: string;
  progress?: number;
  tint: string;
  styles: any;
  colors?: Colors;
}) {
  const negative = unit?.startsWith('−') && colors;
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginTop: 6 }}>
        <Text style={styles.metricValue}>{value}</Text>
        {unit ? (
          <Text
            style={[
              styles.metricUnit,
              negative ? { color: colors!.apricot } : undefined,
            ]}>
            {' '}
            {unit}
          </Text>
        ) : null}
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round(progress * 100)}%`, backgroundColor: tint },
          ]}
        />
      </View>
    </View>
  );
}

function ListRow({ label, value, styles }: { label: string; value: string; styles: any }) {
  return (
    <View style={styles.listRow}>
      <Text style={styles.listLabel}>{label}</Text>
      <Text style={styles.listValue}>{value ? `${value} ›` : '›'}</Text>
    </View>
  );
}

function Divider({ styles }: { styles: any }) {
  return <View style={styles.divider} />;
}

function Legend({ color, label, styles }: { color: string; label: string; styles: any }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function labelFor(g: string): string {
  switch (g) {
    case 'know_period': return 'Know when my period is coming';
    case 'understand_body': return 'Understand my body more';
    case 'track_symptoms': return 'Track symptoms & patterns';
    case 'gather_symptoms': return 'Gather symptoms for doctors';
    case 'get_pregnant': return 'Get pregnant';
    case 'im_pregnant': return "I'm pregnant";
    case 'manage_perimenopause': return 'Manage perimenopause';
    case 'none': return 'No specific goal';
    default: return g;
  }
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.bg,
    },
    closeBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
    closeArrow: { fontSize: 28, color: colors.ink, marginTop: -3 },
    headerTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
    body: { padding: spacing.lg, paddingBottom: 140 },
    identityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    avatarLg: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: colors.lilacSoft,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarLgText: { fontSize: 20, fontWeight: '700', color: colors.lilac },
    name: { fontSize: 20, fontWeight: '600', color: colors.ink, letterSpacing: -0.3 },
    meta: { fontSize: 12.5, color: colors.textFaint, marginTop: 4 },
    modePill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.lilacSoft,
      borderRadius: radius.pill,
      paddingVertical: 14,
      paddingHorizontal: 18,
      marginBottom: spacing.lg,
    },
    modePillLabel: { fontSize: 14, fontWeight: '600', color: colors.ink },
    modePillValueWrap: { flexDirection: 'row', alignItems: 'center' },
    modePillValue: { fontSize: 14, fontWeight: '700', color: colors.lilac, marginRight: 4 },
    modePillChevron: { fontSize: 16, color: colors.lilac },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: colors.ink,
      marginBottom: spacing.sm,
      marginTop: spacing.xs,
    },
    metricsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    metricCard: {
      width: '48.5%',
      padding: spacing.md,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    metricLabel: { fontSize: 11.5, color: colors.textFaint },
    metricValue: { fontSize: 20, fontWeight: '600', color: colors.ink, letterSpacing: -0.2 },
    metricUnit: { fontSize: 12, color: colors.textFaint },
    progressTrack: {
      marginTop: 11,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.track,
      overflow: 'hidden',
    },
    progressFill: { height: 4, borderRadius: 2 },
    hormoneCard: {
      padding: spacing.lg,
      borderRadius: radius.xl,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    hormoneTitle: { fontSize: 14.5, fontWeight: '600', color: colors.ink },
    hormoneSub: { fontSize: 11.5, color: colors.textFaint },
    hormoneChart: {
      marginTop: 14,
      height: 68,
      position: 'relative',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    curveBase: {
      position: 'absolute',
      bottom: 0,
      height: 60,
      borderTopLeftRadius: 60,
      borderTopRightRadius: 60,
    },
    estrogenCurve: {
      left: '22%',
      right: '48%',
      backgroundColor: colors.lilac,
      opacity: 0.35,
    },
    progesteroneCurve: {
      left: '56%',
      right: '10%',
      height: 46,
      backgroundColor: colors.blush,
      opacity: 0.35,
    },
    midMark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: '42%',
      width: 1,
      backgroundColor: colors.lilac,
      opacity: 0.6,
    },
    legendRow: { flexDirection: 'row', marginTop: 12 },
    legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: spacing.lg },
    legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    legendText: { fontSize: 11.5, color: colors.textMuted },
    listCard: {
      borderRadius: radius.xl,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.md,
    },
    listRow: {
      paddingVertical: 15,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    listLabelWrap: { flex: 1, paddingRight: spacing.md },
    listLabel: { fontSize: 13.5, color: colors.ink },
    listSublabel: { fontSize: 11.5, color: colors.textFaint, marginTop: 3 },
    listValue: { fontSize: 13, color: colors.textFaint },
    divider: { height: 1, backgroundColor: colors.border },
    resetBtn: {
      height: 48,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: spacing.md,
    },
    resetText: { fontSize: 14, color: colors.textMuted, fontWeight: '500' },
    version: {
      fontSize: 11,
      color: colors.textFaint,
      textAlign: 'center',
      marginTop: spacing.lg,
    },
  });
}
