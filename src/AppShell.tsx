import { useMemo, useState } from 'react';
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
import { UserProfile } from './store';
import { shortDate } from './cycle';

type Props = {
  profile: UserProfile;
  onReset: () => void;
};

export function AppShell({ profile, onReset }: Props) {
  const { colors } = useTheme();
  const [tab, setTab] = useState<TabKey>('cycle');
  const [trackOpen, setTrackOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const header = useMemo(() => {
    const today = new Date();
    if (tab === 'cycle') return { title: `Hi, ${profile.name}`, subtitle: shortDate(today) };
    if (tab === 'calendar') return { title: 'Calendar', subtitle: 'month' };
    if (tab === 'insights') return { title: 'Insights', subtitle: 'lifestyle' };
    return { title: profile.name, subtitle: 'digital health twin' };
  }, [tab, profile.name]);

  if (profileOpen) {
    return <Profile profile={profile} onClose={() => setProfileOpen(false)} onReset={onReset} />;
  }
  if (chatOpen) {
    return <ChatTab onClose={() => setChatOpen(false)} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TopBar
        title={header.title}
        subtitle={header.subtitle}
        initial={profile.name.charAt(0)}
        onProfilePress={() => setProfileOpen(true)}
      />

      <View style={{ flex: 1 }}>
        {tab === 'cycle' && <CycleTab profile={profile} onOpenChat={() => setChatOpen(true)} />}
        {tab === 'calendar' && (
          <CalendarTab profile={profile} onLogPeriod={() => setTrackOpen(true)} />
        )}
        {tab === 'insights' && <InsightsTab />}
        {tab === 'me' && (
          <Profile profile={profile} onClose={() => setTab('cycle')} onReset={onReset} embedded />
        )}
      </View>

      <TabBar active={tab} onChange={setTab} onPlusPress={() => setTrackOpen(true)} />

      <TrackModal visible={trackOpen} onClose={() => setTrackOpen(false)} />
    </View>
  );
}
