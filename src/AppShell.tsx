import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useTheme } from './theme';
import { TopBar } from './components/TopBar';
import { TabBar, TabKey } from './components/TabBar';
import { CycleTab } from './screens/tabs/CycleTab';
import { CalendarTab } from './screens/tabs/CalendarTab';
import { InsightsTab } from './screens/tabs/InsightsTab';
import { ChatTab } from './screens/tabs/ChatTab';
import { TrackModal } from './screens/TrackModal';
import { Profile } from './screens/Profile';
import { LogEntry, loadLogs, UserProfile } from './store';
import { getLogs, ServerLog } from './api';

function serverLogToEntry(l: ServerLog): LogEntry {
  return {
    date: l.date,
    flow: l.flow ?? undefined,
    mood: l.mood,
    symptoms: l.symptoms,
    note: l.note ?? undefined,
    sleepHours: l.sleepHours ?? undefined,
    waterIntakeMl: l.waterIntakeMl ?? undefined,
    exerciseMinutes: l.exerciseMinutes ?? undefined,
    exerciseType: l.exerciseType ?? undefined,
    weightKg: l.weightKg ?? undefined,
    stressLevel: l.stressLevel ?? undefined,
    basalBodyTemp: l.basalBodyTemp ?? undefined,
    painLevel: l.painLevel ?? undefined,
  };
}

type Props = {
  profile: UserProfile;
  onReset: () => void;
  onEditOnboarding: () => void;
};

export function AppShell({ profile, onReset, onEditOnboarding }: Props) {
  const { colors } = useTheme();
  const [tab, setTab] = useState<TabKey>('cycle');
  const [trackOpen, setTrackOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logs, setLogs] = useState<Record<string, LogEntry>>({});

  const refreshLogs = useCallback(async () => {
    const local = await loadLogs();
    setLogs(local);
    if (!profile.userId) return;
    try {
      const { logs: serverLogs } = await getLogs(profile.userId);
      setLogs((prev) => {
        const merged = { ...local, ...prev };
        for (const l of serverLogs) merged[l.date] = { ...merged[l.date], ...serverLogToEntry(l) };
        return merged;
      });
    } catch {
      // offline or server unreachable; local logs already loaded above
    }
  }, [profile.userId]);

  useEffect(() => {
    refreshLogs();
  }, [refreshLogs]);

  const actualPeriods = useMemo(
    () =>
      Object.values(logs)
        .filter((l) => l.flow && l.flow !== 'none')
        .map((l) => l.date),
    [logs],
  );

  const header = useMemo(() => {
    if (tab === 'cycle') return { title: 'Your current cycle' };
    if (tab === 'calendar') return { title: 'Calendar' };
    if (tab === 'insights') return { title: 'Analysis' };
    return { title: 'Ask Swasthi' };
  }, [tab]);

  if (profileOpen) {
    return (
      <Profile
        profile={profile}
        onClose={() => setProfileOpen(false)}
        onReset={onReset}
        onEditOnboarding={onEditOnboarding}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar title={header.title} onProfilePress={() => setProfileOpen(true)} />

      <View style={{ flex: 1 }}>
        {tab === 'cycle' && <CycleTab profile={profile} onOpenChat={() => setTab('chat')} />}
        {tab === 'calendar' && (
          <CalendarTab profile={profile} actualPeriods={actualPeriods} onLogPeriod={() => setTrackOpen(true)} />
        )}
        {tab === 'insights' && <InsightsTab profile={profile} onLogged={refreshLogs} />}
        {tab === 'chat' && <ChatTab profile={profile} onClose={() => setTab('cycle')} />}
      </View>

      <TabBar active={tab} onChange={setTab} onTrackPress={() => setTrackOpen(true)} />

      <TrackModal
        visible={trackOpen}
        onClose={() => setTrackOpen(false)}
        userId={profile.userId}
        profile={profile}
        logs={logs}
        onSaved={refreshLogs}
      />
    </View>
  );
}
