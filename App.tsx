import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Alarm, MissionConfig, MissionType, DEFAULT_REPS } from './src/core/alarms';
import { dayKey } from './src/core/streaks';
import { demoFromUrl, DemoSetup } from './src/demo';
import { addAlarmListener, completeMission, pendingMission } from './src/services/alarmService';
import { StoreProvider, useStore } from './src/store';
import { EditAlarm } from './src/screens/EditAlarm';
import { Home } from './src/screens/Home';
import { Mission, MissionResult } from './src/screens/Mission';
import { Onboarding } from './src/screens/Onboarding';
import { Paywall } from './src/screens/Paywall';
import { Settings } from './src/screens/Settings';
import { Success } from './src/screens/Success';

export type Route =
  | { name: 'onboarding'; step?: string }
  | { name: 'home' }
  | { name: 'edit'; alarmId?: string }
  | { name: 'mission'; alarmId: string | null; mission: MissionConfig; ringing: boolean; from: 'onboarding' | 'home' | 'alarm' }
  | { name: 'success'; type: string; reps: number; wokeAt: number }
  | { name: 'paywall'; then: 'home'; context?: 'onboarding' | 'default' }
  | { name: 'settings' };

function Router({ demo }: { demo: DemoSetup | null }) {
  const store = useStore();
  const [route, setRoute] = useState<Route | null>(demo?.route ?? null);

  // First screen once stored state is loaded.
  useEffect(() => {
    if (!store.ready || route) return;
    setRoute(store.settings.onboarded ? { name: 'home' } : { name: 'onboarding' });
  }, [store.ready, store.settings.onboarded, route]);

  const openMissionFor = useCallback(
    (alarmId: string) => {
      const alarm: Alarm | undefined = store.alarms.find((a) => a.id === alarmId);
      const mission: MissionConfig = alarm?.mission ?? { type: 'pushups', reps: DEFAULT_REPS.pushups };
      setRoute({ name: 'mission', alarmId, mission, ringing: true, from: 'alarm' });
    },
    [store.alarms],
  );

  // An alarm that's ringing (or whose "Start mission" button was pressed) takes over the app.
  useEffect(() => {
    if (demo || !store.ready) return;
    const check = () => pendingMission().then((id) => id && openMissionFor(id));
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    const off = addAlarmListener(openMissionFor);
    return () => {
      sub.remove();
      off();
    };
  }, [demo, store.ready, openMissionFor]);

  if (!route) return null;

  const onMissionDone = (r: Route & { name: 'mission' }) => (res: MissionResult) => {
    const now = Date.now();
    if (r.from === 'onboarding') {
      setRoute({ name: 'onboarding', step: 'permissions' });
      return;
    }
    if (r.alarmId) completeMission(r.alarmId).catch(() => {});
    const alarm = store.alarms.find((a) => a.id === r.alarmId);
    const scheduled = alarm ? new Date(new Date().setHours(alarm.hour, alarm.minute, 0, 0)).getTime() : now;
    if (r.ringing) {
      store.addLog({
        date: dayKey(new Date(scheduled)),
        alarmId: r.alarmId ?? 'test',
        scheduledAt: Math.min(scheduled, now),
        completedAt: now,
        mission: res.type,
        reps: res.reps,
      });
    }
    setRoute({ name: 'success', type: res.type, reps: res.reps, wokeAt: now });
  };

  switch (route.name) {
    case 'onboarding':
      return (
        <Onboarding
          key={route.step ?? 'start'}
          initialStep={route.step as never}
          onTryMission={(m: MissionType) =>
            setRoute({ name: 'mission', alarmId: null, mission: { type: m, reps: 3 }, ringing: false, from: 'onboarding' })
          }
          onFinish={() => setRoute({ name: 'paywall', then: 'home', context: 'onboarding' })}
        />
      );
    case 'home':
      return (
        <Home
          now={demo?.now}
          onEdit={(id) => setRoute({ name: 'edit', alarmId: id })}
          onNew={() => setRoute({ name: 'edit' })}
          onSettings={() => setRoute({ name: 'settings' })}
          onPaywall={() => setRoute({ name: 'paywall', then: 'home' })}
        />
      );
    case 'edit':
      return (
        <EditAlarm
          alarmId={route.alarmId}
          onDone={() => setRoute({ name: 'home' })}
          onTest={(a) => setRoute({ name: 'mission', alarmId: null, mission: a.mission, ringing: false, from: 'home' })}
        />
      );
    case 'mission':
      return (
        <Mission
          mission={route.mission}
          ringing={route.ringing}
          demoState={demo?.repState}
          onComplete={onMissionDone(route)}
          onCancel={() => setRoute(route.from === 'onboarding' ? { name: 'onboarding', step: 'try' } : { name: 'home' })}
        />
      );
    case 'success':
      return (
        <Success
          type={route.type}
          reps={route.reps}
          wokeAt={new Date(route.wokeAt)}
          onDone={() => setRoute({ name: 'home' })}
          onPaywall={() => setRoute({ name: 'paywall', then: 'home' })}
        />
      );
    case 'paywall':
      return <Paywall context={route.context} onDone={() => setRoute({ name: 'home' })} onClose={() => setRoute({ name: 'home' })} />;
    case 'settings':
      return <Settings onBack={() => setRoute({ name: 'home' })} onPaywall={() => setRoute({ name: 'paywall', then: 'home' })} />;
  }
}

export default function App() {
  const demo = Platform.OS === 'web' ? demoFromUrl() : null;
  const [fontsLoaded, fontError] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  // Text renders in system fonts if loading fails, rather than leaving a blank screen.
  if (!fontsLoaded && !fontError) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider initial={demo?.state}>
        <StatusBar style="light" />
        <Router demo={demo} />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
