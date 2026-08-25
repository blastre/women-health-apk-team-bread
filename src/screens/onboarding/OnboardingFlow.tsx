import { useMemo, useState } from 'react';
import {
  Image,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { ob } from './palette';
import { ScreenShell } from './components/ScreenShell';
import { SingleFooter, DualFooter, LinkFooter } from './components/Footers';
import { WheelPicker } from './components/WheelPicker';
import { IconGrid, IconGridItem } from './components/IconGrid';
import { IconRowList } from './components/IconRowList';
import { ToggleRowList } from './components/ToggleRowList';
import { DatePickerCalendar } from './components/DatePickerCalendar';
import { Goal, UserProfile } from '../../store';
import { parseYmd, ymd } from '../../cycle';
import { ApiError, getProfile, getUserIdByEmail, serverProfileToLocal } from '../../api';

type Props = {
  onDone: (patch: Partial<UserProfile>) => void;
  onRestore: (userId: number, profile: Partial<UserProfile>) => void;
  /** Re-running onboarding for an already-signed-in user — skips the create-account step. */
  editMode?: boolean;
  initialProfile?: UserProfile;
  onExitEdit?: () => void;
};

const STEP_COUNT = 12;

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

const RESTRICTION_ITEMS = [
  { key: 'gluten', label: 'Gluten' },
  { key: 'lactose', label: 'Lactose / dairy' },
  { key: 'nuts', label: 'Nuts' },
  { key: 'soy', label: 'Soy' },
  { key: 'shellfish', label: 'Shellfish' },
];

const ACTIVITY_OPTIONS: Array<{ key: UserProfile['activityLevel']; label: string }> = [
  { key: 'sedentary', label: 'Sedentary' },
  { key: 'light', label: 'Lightly active' },
  { key: 'moderate', label: 'Moderately active' },
  { key: 'active', label: 'Active' },
  { key: 'very_active', label: 'Very active' },
];
const DIET_OPTIONS: Array<{ key: UserProfile['dietaryPreference']; label: string }> = [
  { key: 'veg', label: 'Vegetarian' },
  { key: 'non_veg', label: 'Non-vegetarian' },
  { key: 'vegan', label: 'Vegan' },
  { key: 'other', label: 'Other' },
];
const PREGNANCY_OPTIONS: Array<{ key: UserProfile['pregnancyStatus']; label: string }> = [
  { key: 'not_pregnant', label: 'Not pregnant' },
  { key: 'pregnant', label: 'Pregnant' },
  { key: 'trying_to_conceive', label: 'Trying to conceive' },
  { key: 'postpartum', label: 'Postpartum' },
  { key: 'unknown', label: "I'd rather not say" },
];
const SLEEP_HOURS_OPTIONS = Array.from({ length: 13 }, (_, i) => 4 + i * 0.5); // 4..10h
const WATER_GOAL_OPTIONS = Array.from({ length: 21 }, (_, i) => 1500 + i * 100); // 1500..3500ml
const STRESS_OPTIONS = [1, 2, 3, 4, 5];

// 10kg-wide buckets from 25kg, with an open-ended "80+" bucket at the top.
const WEIGHT_BUCKETS = [
  { label: '25–35 kg', mid: 30 },
  { label: '35–45 kg', mid: 40 },
  { label: '45–55 kg', mid: 50 },
  { label: '55–65 kg', mid: 60 },
  { label: '65–75 kg', mid: 70 },
  { label: '75–80 kg', mid: 77.5 },
  { label: '80+ kg', mid: 85 },
];

/** Seeds onboarding state from an existing profile when re-running the flow for a signed-in user. */
function deriveInitialState(p: UserProfile | undefined, today: Date) {
  if (!p) {
    return {
      name: '',
      email: '',
      birthYearIdx: BIRTH_YEARS.indexOf('2000'),
      goals: [] as Goal[],
      trackPriorities: [] as string[],
      periodFrequency: null as string | null,
      lastPeriodStart: null as string | null,
      calYear: today.getFullYear(),
      calMonth: today.getMonth(),
      bleedDaysIdx: 3,
      conditions: [] as string[],
      birthControlIdx: 0,
      reminderSchedule: 0,
      reminderTime: 1,
      reminderMessage: 0,
      reminderSound: true,
      weightRangeIdx: 3,
      heightCm: '',
      dietaryRestrictions: [] as string[],
      medications: '',
      activityIdx: 2,
      dietIdx: 0,
      typicalSleepIdx: SLEEP_HOURS_OPTIONS.indexOf(7),
      sleepGoalIdx: SLEEP_HOURS_OPTIONS.indexOf(8),
      waterGoalIdx: WATER_GOAL_OPTIONS.indexOf(2500),
      stressIdx: 1,
      pregnancyIdx: 0,
    };
  }
  const lastPeriodDate = p.lastPeriodStart ? parseYmd(p.lastPeriodStart) : today;
  const closestWeightIdx = p.weightKg == null
    ? 3
    : WEIGHT_BUCKETS.reduce(
        (best, b, i) => (Math.abs(b.mid - p.weightKg!) < Math.abs(WEIGHT_BUCKETS[best].mid - p.weightKg!) ? i : best),
        3,
      );
  const reminderScheduleIdx = p.reminderDaysBefore === 1 ? 0 : p.reminderDaysBefore === 2 ? 1 : 2;
  return {
    name: p.name ?? '',
    email: p.email ?? '',
    birthYearIdx: Math.max(0, BIRTH_YEARS.indexOf(String(p.birthYear ?? 2000))),
    goals: p.goals ?? [],
    trackPriorities: p.trackPriorities ?? [],
    periodFrequency: p.periodFrequency ?? null,
    lastPeriodStart: p.lastPeriodStart ?? null,
    calYear: lastPeriodDate.getFullYear(),
    calMonth: lastPeriodDate.getMonth(),
    bleedDaysIdx: Math.min(7, Math.max(0, (p.periodLength ?? 4) - 1)),
    conditions: p.healthConditions ?? [],
    birthControlIdx: Math.max(0, BIRTH_CONTROL_OPTIONS.indexOf(p.birthControl ?? 'None')),
    reminderSchedule: reminderScheduleIdx,
    reminderTime: Math.max(0, TIME_OPTIONS.indexOf(p.reminderTime ?? TIME_OPTIONS[1])),
    reminderMessage: Math.max(0, MESSAGE_OPTIONS.indexOf(p.reminderMessage ?? MESSAGE_OPTIONS[0])),
    reminderSound: p.reminderSound ?? true,
    weightRangeIdx: closestWeightIdx,
    heightCm: p.heightCm != null ? String(p.heightCm) : '',
    dietaryRestrictions: p.dietaryRestrictions ?? [],
    medications: (p.medications ?? []).join(', '),
    activityIdx: Math.max(0, ACTIVITY_OPTIONS.findIndex((o) => o.key === p.activityLevel)),
    dietIdx: Math.max(0, DIET_OPTIONS.findIndex((o) => o.key === p.dietaryPreference)),
    typicalSleepIdx: Math.max(0, SLEEP_HOURS_OPTIONS.indexOf(p.typicalSleepHours ?? 7)),
    sleepGoalIdx: Math.max(0, SLEEP_HOURS_OPTIONS.indexOf(p.sleepGoalHours ?? 8)),
    waterGoalIdx: Math.max(0, WATER_GOAL_OPTIONS.indexOf(p.waterIntakeGoalMl ?? 2500)),
    stressIdx: Math.max(0, STRESS_OPTIONS.indexOf(p.stressLevelBaseline ?? 2)),
    pregnancyIdx: Math.max(0, PREGNANCY_OPTIONS.findIndex((o) => o.key === p.pregnancyStatus)),
  };
}

export function OnboardingFlow({ onDone, onRestore, editMode, initialProfile, onExitEdit }: Props) {
  const [step, setStep] = useState(0);

  const today = new Date();
  // Computed once per mount — this component remounts fresh each time edit mode is entered.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const init = useMemo(() => deriveInitialState(editMode ? initialProfile : undefined, today), []);

  const [name, setName] = useState(init.name);
  const [email, setEmail] = useState(init.email);
  const [restoreMode, setRestoreMode] = useState(false);
  const [restoreEmail, setRestoreEmail] = useState('');
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [birthYearIdx, setBirthYearIdx] = useState(init.birthYearIdx);
  const [goals, setGoals] = useState<Goal[]>(init.goals);
  const [trackPriorities, setTrackPriorities] = useState<string[]>(init.trackPriorities);
  const [periodFrequency, setPeriodFrequency] = useState<string | null>(init.periodFrequency);

  const [calYear, setCalYear] = useState(init.calYear);
  const [calMonth, setCalMonth] = useState(init.calMonth);
  const [lastPeriodStart, setLastPeriodStart] = useState<string | null>(init.lastPeriodStart);

  const [bleedDaysIdx, setBleedDaysIdx] = useState(init.bleedDaysIdx);

  const [conditions, setConditions] = useState<string[]>(init.conditions);
  const [birthControlIdx, setBirthControlIdx] = useState(init.birthControlIdx);

  const [reminderSchedule, setReminderSchedule] = useState(init.reminderSchedule);
  const [reminderTime, setReminderTime] = useState(init.reminderTime);
  const [reminderMessage, setReminderMessage] = useState(init.reminderMessage);
  const [reminderSound, setReminderSound] = useState(init.reminderSound);

  const [weightRangeIdx, setWeightRangeIdx] = useState(init.weightRangeIdx);
  const [heightCm, setHeightCm] = useState(init.heightCm);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(init.dietaryRestrictions);
  const [medications, setMedications] = useState(init.medications);

  const [activityIdx, setActivityIdx] = useState(init.activityIdx);
  const [dietIdx, setDietIdx] = useState(init.dietIdx);
  const [typicalSleepIdx, setTypicalSleepIdx] = useState(init.typicalSleepIdx);
  const [sleepGoalIdx, setSleepGoalIdx] = useState(init.sleepGoalIdx);
  const [waterGoalIdx, setWaterGoalIdx] = useState(init.waterGoalIdx);
  const [stressIdx, setStressIdx] = useState(init.stressIdx);
  const [pregnancyIdx, setPregnancyIdx] = useState(init.pregnancyIdx);

  const restrictionValues = useMemo(() => {
    const map: Record<string, boolean> = {};
    dietaryRestrictions.forEach((r) => (map[r] = true));
    return map;
  }, [dietaryRestrictions]);

  const toggleRestriction = (key: string, next: boolean) => {
    setDietaryRestrictions((cur) => (next ? [...cur, key] : cur.filter((r) => r !== key)));
  };

  // Step 1 is "create your account" (name + email) — skipped entirely in edit
  // mode since we're re-running onboarding for an already signed-in user.
  const goNext = () =>
    setStep((s) => {
      const next = Math.min(STEP_COUNT - 1, s + 1);
      return editMode && next === 1 ? 2 : next;
    });
  const goBack = () => {
    if (editMode && step === 0) {
      onExitEdit?.();
      return;
    }
    setStep((s) => {
      const prev = Math.max(0, s - 1);
      return editMode && prev === 1 ? 0 : prev;
    });
  };

  const handleRestore = async () => {
    const trimmed = restoreEmail.trim();
    if (!trimmed) return;
    setRestoreLoading(true);
    setRestoreError(null);
    try {
      const { userId } = await getUserIdByEmail(trimmed);
      const { profile: serverProfile } = await getProfile(userId);
      onRestore(userId, serverProfileToLocal(serverProfile));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setRestoreError("We couldn't find an account with that email.");
      } else {
        setRestoreError('Something went wrong. Check your connection and try again.');
      }
    } finally {
      setRestoreLoading(false);
    }
  };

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
      medications: medications
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean),
      reminderEnabled,
      reminderDaysBefore: reminderSchedule === 0 ? 1 : reminderSchedule === 1 ? 2 : 0,
      reminderTime: TIME_OPTIONS[reminderTime],
      reminderMessage: MESSAGE_OPTIONS[reminderMessage],
      reminderSound,
      onboarded: true,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      weightKg: WEIGHT_BUCKETS[weightRangeIdx].mid,
      heightCm: heightCm.trim() ? Number(heightCm) : undefined,
      dietaryRestrictions,
      activityLevel: ACTIVITY_OPTIONS[activityIdx].key,
      dietaryPreference: DIET_OPTIONS[dietIdx].key,
      typicalSleepHours: SLEEP_HOURS_OPTIONS[typicalSleepIdx],
      sleepGoalHours: SLEEP_HOURS_OPTIONS[sleepGoalIdx],
      waterIntakeGoalMl: WATER_GOAL_OPTIONS[waterGoalIdx],
      stressLevelBaseline: STRESS_OPTIONS[stressIdx],
      pregnancyStatus: PREGNANCY_OPTIONS[pregnancyIdx].key,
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
    if (restoreMode) {
      return (
        <ScreenShell
          onBack={() => setRestoreMode(false)}
          icon={<Mascot source={require('../../assets/mascot/mascot-wave.png')} />}
          title="Restore your account"
          subtitle="Enter the email you signed up with and we'll bring your data back."
          footer={
            <SingleFooter
              label={restoreLoading ? 'Checking…' : 'Restore account'}
              onPress={handleRestore}
              disabled={!restoreEmail.trim() || restoreLoading}
            />
          }>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={ob.textFaint}
            value={restoreEmail}
            onChangeText={(t) => {
              setRestoreEmail(t);
              setRestoreError(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoFocus
          />
          {restoreError ? <Text style={styles.restoreError}>{restoreError}</Text> : null}
        </ScreenShell>
      );
    }
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Mascot source={require('../../assets/mascot/mascot-wave.png')} />}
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
        <TouchableOpacity onPress={() => setRestoreMode(true)} style={styles.restoreLinkWrap}>
          <Text style={styles.restoreLink}>Already have an account? Restore it</Text>
        </TouchableOpacity>
      </ScreenShell>
    );
  }

  if (step === 2) {
    return (
      <ScreenShell
        onBack={goBack}
        title="What would you like to do with Swasthi?"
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
        icon={<Mascot source={require('../../assets/mascot/mascot-confused.png')} />}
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

  if (step === 9) {
    return (
      <ScreenShell
        onBack={goBack}
        icon={<Emoji glyph="⚖️" bg={ob.blue} />}
        title="A few body basics"
        subtitle="Helps us give more accurate insights. All optional."
        footer={<SingleFooter label="Next" onPress={goNext} />}>
        <Text style={styles.section}>Weight</Text>
        <View style={styles.weightSliderWrap}>
          <Text style={styles.weightValue}>{WEIGHT_BUCKETS[weightRangeIdx].label}</Text>
          {/* @ts-expect-error react-native-community/slider's types don't yet support React 19's JSX element typing */}
          <Slider
            minimumValue={0}
            maximumValue={WEIGHT_BUCKETS.length - 1}
            step={1}
            value={weightRangeIdx}
            onValueChange={setWeightRangeIdx}
            minimumTrackTintColor={ob.link}
            maximumTrackTintColor={ob.track}
            thumbTintColor={ob.link}
          />
          <View style={styles.weightSliderEnds}>
            <Text style={styles.weightSliderEndLabel}>{WEIGHT_BUCKETS[0].label}</Text>
            <Text style={styles.weightSliderEndLabel}>{WEIGHT_BUCKETS[WEIGHT_BUCKETS.length - 1].label}</Text>
          </View>
        </View>
        <TextInput
          style={styles.input}
          placeholder="Height (cm)"
          placeholderTextColor={ob.textFaint}
          value={heightCm}
          onChangeText={setHeightCm}
          keyboardType="numeric"
        />
        <Text style={styles.section}>Any dietary restrictions?</Text>
        <ToggleRowList items={RESTRICTION_ITEMS} values={restrictionValues} onChange={toggleRestriction} />
        <Text style={[styles.section, { marginTop: 8 }]}>Medications (beyond birth control)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. iron, sumatriptan"
          placeholderTextColor={ob.textFaint}
          value={medications}
          onChangeText={setMedications}
        />
      </ScreenShell>
    );
  }

  if (step === 10) {
    return (
      <ScreenShell
        onBack={goBack}
        title="Your health & lifestyle settings"
        subtitle="Tap any row to cycle through options."
        centerTitle={false}
        footer={<SingleFooter label="Next" onPress={goNext} />}>
        <View style={styles.settingsCard}>
          <SettingRow
            label="Activity level"
            value={ACTIVITY_OPTIONS[activityIdx].label}
            onPress={() => setActivityIdx((i) => (i + 1) % ACTIVITY_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Eating style"
            value={DIET_OPTIONS[dietIdx].label}
            onPress={() => setDietIdx((i) => (i + 1) % DIET_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Typical sleep"
            value={`${SLEEP_HOURS_OPTIONS[typicalSleepIdx]}h`}
            onPress={() => setTypicalSleepIdx((i) => (i + 1) % SLEEP_HOURS_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Sleep goal"
            value={`${SLEEP_HOURS_OPTIONS[sleepGoalIdx]}h`}
            onPress={() => setSleepGoalIdx((i) => (i + 1) % SLEEP_HOURS_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Water goal"
            value={`${WATER_GOAL_OPTIONS[waterGoalIdx]} ml`}
            onPress={() => setWaterGoalIdx((i) => (i + 1) % WATER_GOAL_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Baseline stress"
            value={`${STRESS_OPTIONS[stressIdx]} / 5`}
            onPress={() => setStressIdx((i) => (i + 1) % STRESS_OPTIONS.length)}
          />
          <View style={styles.divider} />
          <SettingRow
            label="Pregnancy status"
            value={PREGNANCY_OPTIONS[pregnancyIdx].label}
            onPress={() => setPregnancyIdx((i) => (i + 1) % PREGNANCY_OPTIONS.length)}
          />
        </View>
      </ScreenShell>
    );
  }

  // step 11 — reminder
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
            <Text style={styles.notifApp}>Swasthi</Text>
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

function Mascot({ source }: { source: ReturnType<typeof require> }) {
  return (
    <View style={styles.emojiCircle}>
      <Image source={source} style={styles.mascotImg} />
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
  mascotImg: { width: 48, height: 48, borderRadius: 24 },
  input: {
    height: 52,
    borderRadius: 16,
    backgroundColor: ob.row,
    paddingHorizontal: 16,
    fontSize: 16,
    color: ob.text,
    marginBottom: 12,
  },
  restoreLinkWrap: { alignItems: 'center', paddingVertical: 14, marginTop: 4 },
  restoreLink: { fontSize: 13.5, color: ob.link, fontWeight: '600' },
  restoreError: {
    fontSize: 13,
    color: ob.red,
    textAlign: 'center',
    marginTop: 8,
  },
  footnote: {
    fontSize: 12,
    color: ob.textFaint,
    textAlign: 'center',
    marginTop: 8,
  },
  section: {
    fontSize: 13,
    fontWeight: '600',
    color: ob.textMuted,
    marginBottom: 10,
    marginTop: 4,
  },
  weightSliderWrap: {
    backgroundColor: ob.row,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    marginBottom: 12,
  },
  weightValue: {
    fontSize: 20,
    fontWeight: '700',
    color: ob.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  weightSliderEnds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  weightSliderEndLabel: { fontSize: 11, color: ob.textFaint },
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
