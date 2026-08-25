import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  darkColors,
  lightColors,
  ThemeContext,
  ThemeName,
  useTheme,
} from './src/theme';
import {
  ApiError,
  APP_VERSION,
  createUser,
  getProfile,
  getVersion,
  isVersionBelow,
  patchProfile,
  serverProfileToLocal,
} from './src/api';
import { AppShell } from './src/AppShell';
import { OnboardingFlow } from './src/screens/onboarding/OnboardingFlow';
import { UpdateRequiredScreen } from './src/screens/UpdateRequiredScreen';
import { defaultProfile, loadProfile, saveProfile, UserProfile } from './src/store';

function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [outdated, setOutdated] = useState(false);
  const [theme, setThemeState] = useState<ThemeName>('dark');

  useEffect(() => {
    Promise.all([
      loadProfile(),
      getVersion()
        .then((v) => isVersionBelow(APP_VERSION, v.minSupportedVersion))
        .catch(() => false), // fail open — a network hiccup shouldn't lock users out
    ]).then(([p, isOutdated]) => {
      setProfile(p);
      setThemeState(p.theme ?? 'dark');
      setOutdated(isOutdated);
      setReady(true);

      // Refresh from the server in the background if we have an account;
      // silently keep the local copy on any failure (offline, 404, etc).
      if (p.userId) {
        getProfile(p.userId)
          .then(({ profile: serverProfile }) => {
            const merged = { ...p, ...serverProfileToLocal(serverProfile), userId: p.userId };
            setProfile(merged);
            setThemeState(merged.theme ?? 'dark');
            saveProfile(merged);
          })
          .catch(() => {});
      }
    });
  }, []);

  const setTheme = useCallback(
    async (t: ThemeName) => {
      setThemeState(t);
      setProfile((cur) => {
        const next = { ...(cur ?? defaultProfile), theme: t };
        saveProfile(next);
        if (next.userId) patchProfile(next.userId, { theme: t }).catch(() => {});
        return next;
      });
    },
    [],
  );

  const toggle = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({
      theme,
      colors: theme === 'dark' ? darkColors : lightColors,
      toggle,
      setTheme,
    }),
    [theme, toggle, setTheme],
  );

  const finishOnboarding = useCallback(
    async (patch: Partial<UserProfile>) => {
      const next: UserProfile = {
        ...(profile ?? defaultProfile),
        ...patch,
        onboarded: true,
        theme,
      };
      setProfile(next);
      await saveProfile(next);

      try {
        const { userId } = await createUser({
          name: next.name,
          email: next.email,
          age: next.age,
          birthYear: next.birthYear,
          cycleLength: next.cycleLength,
          periodLength: next.periodLength,
          lastPeriodStart: next.lastPeriodStart,
          goals: next.goals,
          trackPriorities: next.trackPriorities,
          periodFrequency: next.periodFrequency,
          healthConditions: next.healthConditions,
          birthControl: next.birthControl,
          medications: next.medications,
          reminderEnabled: next.reminderEnabled,
          reminderDaysBefore: next.reminderDaysBefore,
          reminderTime: next.reminderTime,
          reminderMessage: next.reminderMessage,
          reminderSound: next.reminderSound,
          onboarded: true,
          theme: next.theme,
          timezone: next.timezone,
          weightKg: next.weightKg,
          heightCm: next.heightCm,
          activityLevel: next.activityLevel,
          dietaryPreference: next.dietaryPreference,
          dietaryRestrictions: next.dietaryRestrictions,
          sleepGoalHours: next.sleepGoalHours,
          typicalSleepHours: next.typicalSleepHours,
          waterIntakeGoalMl: next.waterIntakeGoalMl,
          stressLevelBaseline: next.stressLevelBaseline,
          pregnancyStatus: next.pregnancyStatus,
        });
        const withId = { ...next, userId };
        setProfile(withId);
        await saveProfile(withId);
      } catch (err) {
        // account creation failed (offline, email taken, etc) — the user
        // still gets a working local-only profile; nothing to surface here
        // beyond staying signed in locally.
        if (err instanceof ApiError && err.code === 'email_taken') {
          // leave as-is; a future "restore account" flow can recover the id
        }
      }
    },
    [profile, theme],
  );

  const restoreProfile = useCallback(
    async (userId: number, serverProfile: Partial<UserProfile>) => {
      const next: UserProfile = {
        ...defaultProfile,
        ...serverProfile,
        userId,
        onboarded: true,
      };
      setProfile(next);
      setThemeState(next.theme ?? 'dark');
      await saveProfile(next);
    },
    [],
  );

  const reset = useCallback(async () => {
    await AsyncStorage.clear();
    setProfile({ ...defaultProfile, onboarded: false, theme: 'dark' });
    setThemeState('dark');
  }, []);

  const [editingOnboarding, setEditingOnboarding] = useState(false);

  // Re-running onboarding for an already signed-in user: patch the existing
  // account in place rather than finishOnboarding's createUser path, which
  // would otherwise register a brand-new account on every retake.
  const finishEditOnboarding = useCallback(async (patch: Partial<UserProfile>) => {
    setEditingOnboarding(false);
    setProfile((cur) => {
      const next: UserProfile = { ...(cur ?? defaultProfile), ...patch, onboarded: true };
      saveProfile(next);
      if (next.userId) patchProfile(next.userId, patch).catch(() => {});
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={value}>
      <Root
        ready={ready}
        outdated={outdated}
        profile={profile}
        onDone={finishOnboarding}
        onRestore={restoreProfile}
        onReset={reset}
        editingOnboarding={editingOnboarding}
        onEditOnboarding={() => setEditingOnboarding(true)}
        onExitEditOnboarding={() => setEditingOnboarding(false)}
        onEditDone={finishEditOnboarding}
      />
    </ThemeContext.Provider>
  );
}

function Root({
  ready,
  outdated,
  profile,
  onDone,
  onRestore,
  onReset,
  editingOnboarding,
  onEditOnboarding,
  onExitEditOnboarding,
  onEditDone,
}: {
  ready: boolean;
  outdated: boolean;
  profile: UserProfile | null;
  onDone: (p: Partial<UserProfile>) => void;
  onRestore: (userId: number, profile: Partial<UserProfile>) => void;
  onReset: () => void;
  editingOnboarding: boolean;
  onEditOnboarding: () => void;
  onExitEditOnboarding: () => void;
  onEditDone: (p: Partial<UserProfile>) => void;
}) {
  const { colors, theme } = useTheme();
  const showOnboarding = (ready && profile && !profile.onboarded) || editingOnboarding;
  const bg = showOnboarding ? '#0E0E11' : colors.bg;
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={showOnboarding || theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={bg}
      />
      <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={['top', 'bottom']}>
        {!ready || !profile ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
            <ActivityIndicator color={colors.lilac} />
          </View>
        ) : outdated ? (
          <UpdateRequiredScreen />
        ) : editingOnboarding ? (
          <OnboardingFlow
            editMode
            initialProfile={profile}
            onDone={onEditDone}
            onRestore={onRestore}
            onExitEdit={onExitEditOnboarding}
          />
        ) : !profile.onboarded ? (
          <OnboardingFlow onDone={onDone} onRestore={onRestore} />
        ) : (
          <AppShell profile={profile} onReset={onReset} onEditOnboarding={onEditOnboarding} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;
