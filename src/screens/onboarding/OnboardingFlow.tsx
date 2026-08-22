import { useMemo, useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ob } from './palette';
import { ScreenShell } from './components/ScreenShell';
import { SingleFooter, DualFooter, LinkFooter } from './components/Footers';
import { WheelPicker } from './components/WheelPicker';
import { IconGrid, IconGridItem } from './components/IconGrid';
import { IconRowList } from './components/IconRowList';
import { ToggleRowList } from './components/ToggleRowList';
import { DatePickerCalendar } from './components/DatePickerCalendar';
import { Goal, UserProfile } from '../../store';
import { ymd } from '../../cycle';

type Props = {
  onDone: (patch: Partial<UserProfile>) => void;
};

const STEP_COUNT = 10;

const GOAL_ITEMS: IconGridItem[] = [
  { key: 'know_period', label: 'Know when my period is coming', glyph: '💧', iconBg: ob.red, iconColor: ob.redIcon },
  { key: 'understand_body', label: 'Understand my body more', glyph: '💙', iconBg: ob.blue, iconColor: ob.blueIcon },
  { key: 'track_symptoms', label: 'Track symptoms and discover patterns', glyph: '📋', iconBg: ob.teal, iconColor: ob.tealIcon },
  { key: 'gather_symptoms', label: 'Gather symptoms for doctors', glyph: '🩺', iconBg: ob.magenta, iconColor: ob.magentaIcon },
  { key: 'get_pregnant', label: 'Get pregnant', glyph: '💉', iconBg: ob.blue, iconColor: ob.blueIcon },
  { key: 'im_pregnant', label: "I'm pregnant", glyph: '🤰', iconBg: ob.indigo, iconColor: ob.indigoIcon },
  { key: 'manage_perimenopause', label: 'Manage perimenopause', glyph: '🌙', iconBg: ob.maroon, iconColor: ob.maroonIcon },
  { key: 'none', label: 'None of the above', glyph: '🚫', iconBg: 'rgba(255,255,255,0.10)', iconColor: ob.grayIcon },
];

const TRACK_ITEMS = [
  { key: 'period_flow', label: 'Period flow', glyph: '💧', iconBg: ob.red, iconColor: ob.redIcon },
  { key: 'pms', label: 'PMS', glyph: '☁️', iconBg: ob.orange, iconColor: ob.orangeIcon },
  { key: 'feelings', label: 'My feelings', glyph: '🙂', iconBg: ob.orange, iconColor: ob.orangeIcon },
  { key: 'energy', label: 'Energy levels', glyph: '🏃', iconBg: ob.orange, iconColor: ob.orangeIcon },
  { key: 'sex_life', label: 'Sex life', glyph: '🔥', iconBg: ob.teal, iconColor: ob.tealIcon },
  { key: 'skin', label: 'Skin', glyph: '✨', iconBg: ob.blue, iconColor: ob.blueIcon },
  { key: 'cramps', label: 'Cramps and pain', glyph: '⚡', iconBg: ob.blue, iconColor: ob.blueIcon },
];

const FREQUENCY_ITEMS = [
  { key: 'regular', label: "They're regular" },
  { key: 'irregular', label: "They're irregular or unpredictable" },
  { key: 'none', label: "I don't have periods" },
  { key: 'unknown', label: "I don't know" },
];

const CONDITION_ITEMS = [
  { key: 'none', label: 'None of the conditions below' },
  { key: 'endometriosis', label: 'Endometriosis' },
  { key: 'adenomyosis', label: 'Adenomyosis' },
  { key: 'pmos_pcos', label: 'Polyendocrine metabolic ovarian syndrome (PMOS), formerly polycystic ovary syndrome (PCOS)' },
  { key: 'perimenopause', label: 'Perimenopause or menopause' },
  { key: 'poi', label: 'Premature ovarian insufficiency (POI)' },
  { key: 'migraines', label: 'Migraines' },
];

const BIRTH_CONTROL_OPTIONS = [
  'None',
  'Combined pill',
  'Minipill',
  'Birth control shot',
  'Patch',
  'Hormonal IUD',
  'Copper IUD',
  'Implant',
  'Vaginal ring',
];

const SCHEDULE_OPTIONS = ['1 day before', '2 days before', 'On the day'];
const TIME_OPTIONS = ['7:00 AM', '8:00 AM', '9:00 AM'];
const MESSAGE_OPTIONS = [
  'Your new cycle will start soon',
  "Don't forget to log today",
  'Time to get ready for your period',
];

const BIRTH_YEARS = Array.from({ length: 60 }, (_, i) => String(2010 - i));
const BLEED_DAYS = Array.from({ length: 8 }, (_, i) => `${i + 1} day${i === 0 ? '' : 's'}`);

export function OnboardingFlow({ onDone }: Props) {
  const [step, setStep] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [birthYearIdx, setBirthYearIdx] = useState(BIRTH_YEARS.indexOf('2000'));
  const [goals, setGoals] = useState<Goal[]>([]);
  const [trackPriorities, setTrackPriorities] = useState<string[]>([]);
  const [periodFrequency, setPeriodFrequency] = useState<string | null>(null);

  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [lastPeriodStart, setLastPeriodStart] = useState<string | null>(null);

  const [bleedDaysIdx, setBleedDaysIdx] = useState(3);

  const [conditions, setConditions] = useState<string[]>([]);
  const [birthControlIdx, setBirthControlIdx] = useState(0);

  const [reminderSchedule, setReminderSchedule] = useState(0);
  const [reminderTime, setReminderTime] = useState(1);
  const [reminderMessage, setReminderMessage] = useState(0);
  const [reminderSound, setReminderSound] = useState(true);

  const goNext = () => setStep((s) => Math.min(STEP_COUNT - 1, s + 1));
  const goBack = () => setStep((s) => Math.max(0, s - 1));

  const toggleGoal = (key: string) => {
    setGoals((cur) => {
      if (key === 'none') return cur.includes('none' as Goal) ? [] : (['none'] as Goal[]);
      const withoutNone = cur.filter((g) => g !== 'none');
      return withoutNone.includes(key as Goal)
        ? withoutNone.filter((g) => g !== key)
        : [...withoutNone, key as Goal];
    });
  };

  const toggleTrackPriority = (key: string) => {
    setTrackPriorities((cur) =>
      cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
    );
  };

  const toggleCondition = (key: string, next: boolean) => {
    setConditions((cur) => {
      if (key === 'none') return next ? ['none'] : [];
      const withoutNone = cur.filter((c) => c !== 'none');
      if (next) return [...withoutNone, key];
      return withoutNone.filter((c) => c !== key);
    });
  };

  const conditionValues = useMemo(() => {
    const map: Record<string, boolean> = {};
    conditions.forEach((c) => (map[c] = true));
    return map;
  }, [conditions]);

  const finish = (reminderEnabled: boolean) => {
    const birthYear = parseInt(BIRTH_YEARS[birthYearIdx], 10);
    const nowYear = new Date().getFullYear();
    onDone({
      name: name.trim() || 'Aanya',
      email: email.trim() || undefined,
      age: Math.max(13, nowYear - birthYear),
      birthYear,
      goals,
      trackPriorities,
      periodFrequency: (periodFrequency as any) ?? 'unknown',
      lastPeriodStart: lastPeriodStart ?? ymd(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 14)),
      periodLength: bleedDaysIdx + 1,
      healthConditions: conditions,
      birthControl: BIRTH_CONTROL_OPTIONS[birthControlIdx],
      reminderEnabled,
      reminderDaysBefore: reminderSchedule === 0 ? 1 : reminderSchedule === 1 ? 2 : 0,
      reminderTime: TIME_OPTIONS[reminderTime],
      reminderMessage: MESSAGE_OPTIONS[reminderMessage],
      reminderSound,
      onboarded: true,
    });
  };

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
    else setCalMonth(calMonth - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
    else setCalMonth(calMonth + 1);
  };

  if (step === 0) {
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Emoji glyph="🎂" bg={ob.orange} />}
        title="What year were you born?"
        subtitle="Since cycles can change over time, this helps us customize the app for you."
        footer={<SingleFooter label="Next" onPress={goNext} />}>
        <WheelPicker items={BIRTH_YEARS} selectedIndex={birthYearIdx} onChange={setBirthYearIdx} />
      </ScreenShell>
    );
  }

  if (step === 1) {
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Emoji glyph="🌸" bg={ob.red} />}
        title="Create your account"
        footer={<SingleFooter label="Create account" onPress={goNext} disabled={!name.trim()} />}>
        <TextInput
          style={styles.input}
          placeholder="Name"
          placeholderTextColor={ob.textFaint}
          value={name}
          onChangeText={setName}
          autoFocus
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={ob.textFaint}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </ScreenShell>
    );
  }

  if (step === 2) {
    return (
      <ScreenShell
        onBack={goBack}
        title="What would you like to do with Luna?"
        subtitle="You can select multiple goals."
        centerTitle={false}
        footer={<SingleFooter label="Next" onPress={goNext} disabled={goals.length === 0} />}>
        <IconGrid items={GOAL_ITEMS} selected={goals} onToggle={toggleGoal} />
      </ScreenShell>
    );
  }

  if (step === 3) {
    return (
      <ScreenShell
        onBack={goBack}
        title="What's most important for you to track?"
        subtitle="You can select multiple categories"
        centerTitle={false}
        footer={
          <DualFooter
            onSecondary={goNext}
            onPrimary={goNext}
            disabled={false}
          />
        }>
        <IconRowList items={TRACK_ITEMS} selected={trackPriorities} onToggle={toggleTrackPriority} />
        <Text style={styles.footnote}>Clue has 200+ tracking options to help you discover patterns</Text>
      </ScreenShell>
    );
  }

  if (step === 4) {
    return (
      <ScreenShell
        onBack={goBack}
        title="How frequent are your periods?"
        centerTitle={false}>
        <IconRowList
          items={FREQUENCY_ITEMS}
          chevron
          onPress={(key) => {
            setPeriodFrequency(key);
            goNext();
          }}
        />
      </ScreenShell>
    );
  }

  if (step === 5) {
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Emoji glyph="💧" bg={ob.red} />}
        title="Select when your last period started"
        subtitle="We can then predict your next period."
        footer={
          <DualFooter
            onSecondary={goNext}
            onPrimary={goNext}
            disabled={!lastPeriodStart}
          />
        }>
        <DatePickerCalendar
          year={calYear}
          month={calMonth}
          selected={lastPeriodStart}
          onSelectDate={setLastPeriodStart}
          onPrevMonth={prevMonth}
          onNextMonth={nextMonth}
        />
      </ScreenShell>
    );
  }

  if (step === 6) {
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Emoji glyph="📅" bg={ob.red} />}
        title="Select how many days you usually bleed"
        subtitle="This helps us calculate how long your next period might be."
        footer={<DualFooter onSecondary={goNext} onPrimary={goNext} />}>
        <WheelPicker items={BLEED_DAYS} selectedIndex={bleedDaysIdx} onChange={setBleedDaysIdx} />
      </ScreenShell>
    );
  }

  if (step === 7) {
    return (
      <ScreenShell
        onBack={goBack}
        title="Do you have any of these health conditions?"
        subtitle={
          'This helps us and researchers better understand the experiences of people with and without these conditions.\n\nThis data will be used for research purposes and is always de-identified when shared with our carefully selected partners.\n\nPlease select any ongoing health conditions diagnosed by a healthcare provider.'
        }
        centerTitle={false}
        footer={
          <LinkFooter
            linkLabel="Prefer not to share now"
            onLink={goNext}
            primaryLabel="Next"
            onPrimary={goNext}
            caption="You can report health conditions any time in settings."
          />
        }>
        <ToggleRowList items={CONDITION_ITEMS} values={conditionValues} onChange={toggleCondition} />
      </ScreenShell>
    );
  }

  if (step === 8) {
    return (
      <ScreenShell
        onBack={goBack}
        title="Select your birth control"
        subtitle="This helps us tailor the app, so it's more useful to you."
        footer={
          <LinkFooter
            linkLabel="Prefer not to share now"
            onLink={goNext}
            primaryLabel="Next"
            onPrimary={goNext}
            caption="You can add birth control any time in settings."
          />
        }>
        <WheelPicker
          items={BIRTH_CONTROL_OPTIONS}
          selectedIndex={birthControlIdx}
          onChange={setBirthControlIdx}
        />
      </ScreenShell>
    );
  }

  // step 9 — reminder
  return (
    <ScreenShell
      onBack={goBack}
      title="Would you like to get a period reminder?"
      subtitle="Use this reminder to feel prepared before your next period starts."
      footer={
        <LinkFooter
          linkLabel="Maybe later"
          onLink={() => finish(false)}
          primaryLabel="Yes, turn on"
          onPrimary={() => finish(true)}
        />
      }>
      <View style={styles.settingsCard}>
        <SettingRow
          label="Schedule"
          value={SCHEDULE_OPTIONS[reminderSchedule]}
          onPress={() => setReminderSchedule((i) => (i + 1) % SCHEDULE_OPTIONS.length)}
        />
        <View style={styles.divider} />
        <SettingRow
          label="Time"
          value={TIME_OPTIONS[reminderTime]}
          onPress={() => setReminderTime((i) => (i + 1) % TIME_OPTIONS.length)}
        />
        <View style={styles.divider} />
        <SettingRow
          label="Message"
          value={MESSAGE_OPTIONS[reminderMessage]}
          onPress={() => setReminderMessage((i) => (i + 1) % MESSAGE_OPTIONS.length)}
          multiline
        />
      </View>

      <View style={styles.notifCard}>
        <View style={styles.notifIcon}>
          <Text style={{ fontSize: 16 }}>🌸</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.notifTopRow}>
            <Text style={styles.notifApp}>Luna</Text>
            <Text style={styles.notifNow}>now</Text>
          </View>
          <Text style={styles.notifMessage}>{MESSAGE_OPTIONS[reminderMessage]}</Text>
        </View>
      </View>

      <View style={styles.soundRow}>
        <Text style={styles.soundLabel}>Play sound</Text>
        <Switch
          value={reminderSound}
          onValueChange={setReminderSound}
          trackColor={{ true: ob.link, false: ob.track }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={ob.track}
        />
      </View>
    </ScreenShell>
  );
}

function Emoji({ glyph, bg }: { glyph: string; bg: string }) {
  return (
    <View style={[styles.emojiCircle, { backgroundColor: bg }]}>
      <Text style={styles.emojiText}>{glyph}</Text>
    </View>
  );
}

function SettingRow({
  label,
  value,
  onPress,
  multiline,
}: {
  label: string;
  value: string;
  onPress: () => void;
  multiline?: boolean;
}) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.settingValueWrap}>
        <Text style={[styles.settingValue, multiline && { textAlign: 'right' }]}>{value}</Text>
        <Text style={styles.pencil}>✎</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  emojiCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: { fontSize: 28 },
  input: {
    height: 52,
    borderRadius: 16,
    backgroundColor: ob.row,
    paddingHorizontal: 16,
    fontSize: 16,
    color: ob.text,
    marginBottom: 12,
  },
  footnote: {
    fontSize: 12,
    color: ob.textFaint,
    textAlign: 'center',
    marginTop: 8,
  },
  settingsCard: {
    backgroundColor: ob.row,
    borderRadius: 18,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  settingLabel: { fontSize: 15, color: ob.text, fontWeight: '500' },
  settingValueWrap: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end', marginLeft: 12 },
  settingValue: { fontSize: 14, color: ob.textMuted, marginRight: 8 },
  pencil: { fontSize: 13, color: ob.link },
  divider: { height: 1, backgroundColor: ob.border },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: ob.rowAlt,
    borderRadius: 18,
    padding: 14,
    marginTop: 20,
  },
  notifIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: ob.red,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  notifTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  notifApp: { fontSize: 13, fontWeight: '700', color: ob.text },
  notifNow: { fontSize: 12, color: ob.textFaint },
  notifMessage: { fontSize: 14, color: ob.text, marginTop: 4 },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: ob.row,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 20,
  },
  soundLabel: { fontSize: 15, color: ob.text, fontWeight: '500' },
});
