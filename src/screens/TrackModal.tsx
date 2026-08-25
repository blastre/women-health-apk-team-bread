import { useEffect, useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Colors, radius, spacing, useTheme } from '../theme';
import { Button } from '../components/Button';
import { IconOption, IconOptionRow } from '../components/IconOption';
import { LogEntry, saveLog, UserProfile } from '../store';
import { addDays, dayInfo, ymd } from '../cycle';
import { putLog } from '../api';

type Props = {
  visible: boolean;
  onClose: () => void;
  userId?: number;
  profile: UserProfile;
  logs?: Record<string, LogEntry>;
  onSaved?: () => void;
};

const FLOWS: Array<{ key: NonNullable<LogEntry['flow']>; label: string }> = [
  { key: 'none', label: 'None' },
  { key: 'light', label: 'Light' },
  { key: 'medium', label: 'Medium' },
  { key: 'heavy', label: 'Heavy' },
];

// The API only persists the `symptoms` string array (no dedicated spotting field),
// so spotting is stored as a tagged symptom entry rather than its own LogEntry field.
const SPOTTING: Array<{ value: string; label: string; color?: string }> = [
  { value: 'Spotting: Red', label: 'Red' },
  { value: 'Spotting: Brown', label: 'Brown', color: '#8B5E3C' },
];

const MOODS = ['Calm', 'Low energy', 'Anxious', 'Irritable', 'Happy', 'Focused'];
const SYMPTOMS: Array<{ value: string; label: string; emoji?: string; image?: ReturnType<typeof require> }> = [
  { value: '😖 Cramps', label: 'Cramps', emoji: '😖' },
  { value: '🎈 Bloating', label: 'Bloating', emoji: '🎈' },
  { value: 'Headache', label: 'Headache', image: require('../assets/mascot/mascot-pain-severe.png') },
  { value: '🔴 Acne', label: 'Acne', emoji: '🔴' },
  { value: '🦴 Back pain', label: 'Back pain', emoji: '🦴' },
  { value: '🎗️ Tender breasts', label: 'Tender breasts', emoji: '🎗️' },
  { value: 'Nausea', label: 'Nausea', image: require('../assets/mascot/mascot-nausea.png') },
  { value: 'Insomnia', label: 'Insomnia', image: require('../assets/mascot/mascot-sleepy-face.png') },
];
const EXERCISE_ICONS: Record<string, ReturnType<typeof require>> = {
  Walk: require('../assets/mascot/mascot-exercise-walk.png'),
  Run: require('../assets/mascot/mascot-exercise-run.png'),
  Yoga: require('../assets/mascot/mascot-exercise-yoga.png'),
  Gym: require('../assets/mascot/mascot-exercise-gym.png'),
  Cycling: require('../assets/mascot/mascot-exercise-cycling.png'),
  Swim: require('../assets/mascot/mascot-exercise-swim.png'),
};
const EXERCISE_TYPES = Object.keys(EXERCISE_ICONS);

const MOOD_ICONS: Record<string, ReturnType<typeof require>> = {
  Calm: require('../assets/mascot/mascot-calm.png'),
  'Low energy': require('../assets/mascot/mascot-low-energy.png'),
  Anxious: require('../assets/mascot/mascot-anxious.png'),
  Irritable: require('../assets/mascot/mascot-irritable.png'),
  Happy: require('../assets/mascot/mascot-happy.png'),
  Focused: require('../assets/mascot/mascot-focused.png'),
};

const PAIN_LABELS = ['Mild', 'Low', 'Medium', 'High', 'Severe', 'Unbearable'];
const PAIN_ICONS = [
  require('../assets/mascot/mascot-pain-mild.png'),
  require('../assets/mascot/mascot-pain-mild.png'),
  require('../assets/mascot/mascot-pain-severe.png'),
  require('../assets/mascot/mascot-pain-severe.png'),
  require('../assets/mascot/mascot-pain-severe.png'),
  require('../assets/mascot/mascot-pain-unbearable.png'),
];
const WATER_BUCKETS = [
  { label: '< 1.5 L', ml: 1250 },
  { label: '1.5 – 2.5 L', ml: 2000 },
  { label: '2.5 – 3.5 L', ml: 3000 },
  { label: '3.5+ L', ml: 4000 },
];

// Mood tags already capture how someone's feeling, so stress is derived from
// them rather than asked as a separate question; higher wins when several are picked.
const MOOD_STRESS: Record<string, number> = {
  Calm: 1,
  Happy: 1,
  Focused: 2,
  'Low energy': 3,
  Irritable: 4,
  Anxious: 5,
};

export function TrackModal({ visible, onClose, userId, profile, logs = {}, onSaved }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [flow, setFlow] = useState<LogEntry['flow']>();
  const [moods, setMoods] = useState<string[]>([]);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [waterIdx, setWaterIdx] = useState(1);
  const [exerciseMinutes, setExerciseMinutes] = useState('');
  const [exerciseType, setExerciseType] = useState<string>();
  const [inPain, setInPain] = useState(false);
  const [painIdx, setPainIdx] = useState(0);

  // Hydrate the form from any already-logged entry (local or server) whenever
  // the selected day or the loaded logs change, so re-opening a past day
  // shows what was actually saved instead of resetting to blank defaults.
  useEffect(() => {
    const existing = logs[ymd(selectedDate)];
    setFlow(existing?.flow);
    setMoods(existing?.mood ?? []);
    setSymptoms(existing?.symptoms ?? []);
    setNote(existing?.note ?? '');
    setSleepHours(existing?.sleepHours != null ? String(existing.sleepHours) : '');
    const waterIdxFound = WATER_BUCKETS.findIndex((b) => b.ml === existing?.waterIntakeMl);
    setWaterIdx(waterIdxFound >= 0 ? waterIdxFound : 1);
    setExerciseMinutes(existing?.exerciseMinutes != null ? String(existing.exerciseMinutes) : '');
    setExerciseType(existing?.exerciseType);
    setInPain(existing?.painLevel != null);
    setPainIdx(existing?.painLevel ? existing.painLevel - 1 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, logs]);

  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const isPeriodDay = (d: Date) => {
    const loggedFlow = logs[ymd(d)]?.flow;
    if (loggedFlow) return loggedFlow !== 'none';
    const info = dayInfo(profile, d);
    return info.isPeriod || info.isPredictedPeriod;
  };
  const periodFlags = days.map(isPeriodDay);

  const toggle = (arr: string[], v: string, setter: (a: string[]) => void) => {
    setter(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  };

  const spottingValues = SPOTTING.map((s) => s.value);
  const selectSpotting = (value: string) => {
    const withoutSpotting = symptoms.filter((s) => !spottingValues.includes(s));
    setSymptoms(symptoms.includes(value) ? withoutSpotting : [...withoutSpotting, value]);
  };

  const handleSave = async () => {
    const date = ymd(selectedDate);
    const stressLevel = moods.length ? Math.max(...moods.map((m) => MOOD_STRESS[m] ?? 3)) : undefined;
    const entry = {
      flow,
      mood: moods,
      symptoms,
      note: note.trim() || undefined,
      sleepHours: sleepHours.trim() ? Number(sleepHours) : undefined,
      waterIntakeMl: WATER_BUCKETS[waterIdx].ml,
      exerciseMinutes: exerciseMinutes.trim() ? Number(exerciseMinutes) : undefined,
      exerciseType,
      stressLevel,
      painLevel: inPain ? painIdx + 1 : undefined,
    };
    await saveLog({ date, ...entry });
    if (userId) {
      putLog(userId, date, entry).catch(() => {}); // best-effort; local copy is already saved
    }
    onSaved?.();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Today</Text>
          <TouchableOpacity onPress={handleSave} accessibilityLabel="Save">
            <Text style={styles.saveTop}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <View style={styles.dowRow}>
            {days.map((d, i) => (
              <Text key={i} style={styles.dowText}>
                {d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1)}
              </Text>
            ))}
          </View>
          <View style={styles.dayStrip}>
            {days.map((d, i) => {
              const selected = ymd(d) === ymd(selectedDate);
              const isPeriod = periodFlags[i];
              const prevSame = i > 0 && periodFlags[i - 1] && !selected;
              const nextSame = i < periodFlags.length - 1 && periodFlags[i + 1] && !selected;
              const cap = {
                borderTopLeftRadius: !prevSame ? 16 : 0,
                borderBottomLeftRadius: !prevSame ? 16 : 0,
                borderTopRightRadius: !nextSame ? 16 : 0,
                borderBottomRightRadius: !nextSame ? 16 : 0,
              };
              return (
                <TouchableOpacity key={i} onPress={() => setSelectedDate(d)} style={styles.dayCell}>
                  <View
                    style={[
                      styles.dayBox,
                      isPeriod && !selected ? [{ backgroundColor: colors.period }, cap] : cap,
                      selected && { borderWidth: 2, borderColor: colors.fertile },
                    ]}>
                    {isPeriod && selected && <View style={styles.periodDot} />}
                    <Text
                      style={[
                        styles.dayNum,
                        isPeriod && !selected && { color: '#FFFFFF', fontWeight: '700' },
                        selected && { color: colors.ink, fontWeight: '700' },
                      ]}>
                      {d.getDate()}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Flow</Text>
            <IconOptionRow>
              {FLOWS.map((f) => (
                <IconOption
                  key={f.key}
                  label={f.label}
                  tone="period"
                  iconName="droplet"
                  selected={flow === f.key}
                  onPress={() => setFlow(f.key)}
                />
              ))}
            </IconOptionRow>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Spotting</Text>
            <IconOptionRow>
              {SPOTTING.map((s) => (
                <IconOption
                  key={s.value}
                  label={s.label}
                  tone="period"
                  iconName="droplet"
                  accentColor={s.color}
                  selected={symptoms.includes(s.value)}
                  onPress={() => selectSpotting(s.value)}
                />
              ))}
            </IconOptionRow>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Feelings</Text>
            <IconOptionRow>
              {MOODS.map((m) => (
                <IconOption
                  key={m}
                  label={m}
                  tone="mood"
                  icon={MOOD_ICONS[m]}
                  selected={moods.includes(m)}
                  onPress={() => toggle(moods, m, setMoods)}
                />
              ))}
            </IconOptionRow>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Symptoms</Text>
            <IconOptionRow>
              {SYMPTOMS.map((s) => (
                <IconOption
                  key={s.value}
                  label={s.label}
                  tone="neutral"
                  icon={s.image}
                  emoji={s.emoji}
                  selected={symptoms.includes(s.value)}
                  onPress={() => toggle(symptoms, s.value, setSymptoms)}
                />
              ))}
            </IconOptionRow>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Exercise</Text>
            <IconOptionRow>
              {EXERCISE_TYPES.map((t) => (
                <IconOption
                  key={t}
                  label={t}
                  tone="neutral"
                  icon={EXERCISE_ICONS[t]}
                  selected={exerciseType === t}
                  onPress={() => setExerciseType(exerciseType === t ? undefined : t)}
                />
              ))}
            </IconOptionRow>
            <TextInput
              style={styles.numInput}
              placeholder="Minutes"
              placeholderTextColor={colors.textFaint}
              value={exerciseMinutes}
              onChangeText={setExerciseMinutes}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Pain</Text>
            <IconOptionRow>
              <IconOption label="Pain free" tone="pain" iconName="smile" selected={!inPain} onPress={() => setInPain(false)} />
              <IconOption label="In pain" tone="pain" iconName="alert-triangle" selected={inPain} onPress={() => setInPain(true)} />
            </IconOptionRow>
            {inPain ? (
              <View style={{ marginTop: spacing.sm }}>
                <View style={styles.sliderLabelRow}>
                  <Image source={PAIN_ICONS[painIdx]} style={styles.sliderFaceIcon} />
                  <Text style={styles.sliderValue}>{PAIN_LABELS[painIdx]}</Text>
                </View>
                {/* @ts-expect-error react-native-community/slider's types don't yet support React 19's JSX element typing */}
                <Slider
                  minimumValue={0}
                  maximumValue={PAIN_LABELS.length - 1}
                  step={1}
                  value={painIdx}
                  onValueChange={setPainIdx}
                  minimumTrackTintColor={colors.blush}
                  maximumTrackTintColor={colors.track}
                  thumbTintColor={colors.blush}
                />
              </View>
            ) : null}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Water intake</Text>
            <View style={styles.sliderLabelRow}>
              <Image source={require('../assets/mascot/mascot-water.png')} style={styles.sliderFaceIcon} />
              <Text style={styles.sliderValue}>{WATER_BUCKETS[waterIdx].label}</Text>
            </View>
            {/* @ts-expect-error react-native-community/slider's types don't yet support React 19's JSX element typing */}
            <Slider
              minimumValue={0}
              maximumValue={WATER_BUCKETS.length - 1}
              step={1}
              value={waterIdx}
              onValueChange={setWaterIdx}
              minimumTrackTintColor={colors.lilac}
              maximumTrackTintColor={colors.track}
              thumbTintColor={colors.lilac}
            />
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sliderLabelRow}>
              <Image source={require('../assets/mascot/mascot-sleep.png')} style={styles.sliderFaceIcon} />
              <Text style={styles.section}>Sleep</Text>
            </View>
            <TextInput
              style={styles.numInput}
              placeholder="Sleep hours"
              placeholderTextColor={colors.textFaint}
              value={sleepHours}
              onChangeText={setSleepHours}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.section}>Notes</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add a note or voice memo…"
              placeholderTextColor={colors.textFaint}
              value={note}
              onChangeText={setNote}
              multiline
            />
          </View>

          <Button label="Save today" onPress={handleSave} style={{ marginTop: spacing.md }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.bg,
    },
    close: { fontSize: 20, color: colors.textMuted, width: 40 },
    title: { fontSize: 17, fontWeight: '700', color: colors.ink },
    saveTop: { fontSize: 14, color: colors.lilac, fontWeight: '600', width: 40, textAlign: 'right' },
    body: { padding: spacing.lg, paddingBottom: 40 },
    dowRow: { flexDirection: 'row', marginBottom: 6 },
    dowText: {
      flex: 1,
      textAlign: 'center',
      color: colors.textFaint,
      fontSize: 11,
      letterSpacing: 1,
    },
    dayStrip: { flexDirection: 'row', marginBottom: spacing.lg },
    dayCell: { flex: 1, aspectRatio: 1, padding: 2 },
    dayBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
    periodDot: {
      position: 'absolute',
      top: 4,
      left: 4,
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: colors.period,
    },
    dayNum: { fontSize: 13, color: colors.ink },
    sectionCard: {
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: spacing.md,
    },
    section: { fontSize: 14, fontWeight: '600', color: colors.ink, marginBottom: spacing.md },
    sliderValue: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 2 },
    sliderLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    sliderFaceIcon: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
    notesInput: {
      minHeight: 68,
      fontSize: 13.5,
      color: colors.ink,
      textAlignVertical: 'top',
      marginTop: 4,
    },
    numInput: {
      height: 40,
      fontSize: 13.5,
      color: colors.ink,
      marginTop: 8,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
    },
  });
}
