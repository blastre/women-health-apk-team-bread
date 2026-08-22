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
import { AppShell } from './src/AppShell';
import { OnboardingFlow } from './src/screens/onboarding/OnboardingFlow';
import { defaultProfile, loadProfile, saveProfile, UserProfile } from './src/store';

function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [theme, setThemeState] = useState<ThemeName>('light');

  useEffect(() => {
    loadProfile().then((p) => {
      setProfile(p);
      setThemeState(p.theme ?? 'light');
      setReady(true);
    });
  }, []);

  const setTheme = useCallback(async (t: ThemeName) => {
    setThemeState(t);
    setProfile((cur) => {
      const next = { ...(cur ?? defaultProfile), theme: t };
      saveProfile(next);
      return next;
    });
  }, []);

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
    },
    [profile, theme],
  );

  const reset = useCallback(async () => {
    await AsyncStorage.clear();
    setProfile({ ...defaultProfile, onboarded: false, theme: 'light' });
    setThemeState('light');
  }, []);

  return (
    <ThemeContext.Provider value={value}>
      <Root
        ready={ready}
        profile={profile}
        onDone={finishOnboarding}
        onReset={reset}
      />
    </ThemeContext.Provider>
  );
}

function Root({
  ready,
  profile,
  onDone,
  onReset,
}: {
  ready: boolean;
  profile: UserProfile | null;
  onDone: (p: Partial<UserProfile>) => void;
  onReset: () => void;
}) {
  const { colors, theme } = useTheme();
  const showOnboarding = ready && profile && !profile.onboarded;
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
        ) : !profile.onboarded ? (
          <OnboardingFlow onDone={onDone} />
        ) : (
          <AppShell profile={profile} onReset={onReset} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;
