import type { Route } from '../App';
import { newAlarm } from './core/alarms';
import { RepState } from './core/repCounter';
import { dayKey, WakeLog } from './core/streaks';
import { defaultState, PersistedState } from './storage';

/**
 * Web-only preview states used to render store screenshots, e.g. `/?shot=home`.
 * Never used in the iOS or Android builds.
 */
export interface DemoSetup {
  route: Route;
  state: Partial<PersistedState> & { isPro?: boolean };
  now?: Date;
  repState?: Partial<RepState>;
}

const NOW = new Date(2026, 11, 21, 21, 40);

function logs(days: number): WakeLog[] {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(2026, 11, 21 - i, 6, 30);
    return { date: dayKey(d), alarmId: 'a1', scheduledAt: d.getTime(), completedAt: d.getTime() + 180000, mission: 'pushups', reps: 15 };
  });
}

export function demoFromUrl(): DemoSetup | null {
  if (typeof window === 'undefined') return null;
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return null;
  const alarms = [
    newAlarm({ id: 'a1', hour: 6, minute: 30, label: 'Gym day', days: [1, 2, 3, 4, 5], mission: { type: 'pushups', reps: 15 } }, 1),
    newAlarm({ id: 'a2', hour: 8, minute: 0, label: 'Weekend', days: [0, 6], mission: { type: 'squats', reps: 20 } }, 2),
    newAlarm({ id: 'a3', hour: 5, minute: 45, label: 'Exam week', days: [], enabled: false, mission: { type: 'scan', reps: 0, scanCode: 'x' } }, 3),
  ];
  const base = { ...defaultState(), alarms, logs: logs(12), settings: { ...defaultState().settings, onboarded: true } };
  const pro = { state: { ...base, isPro: true }, now: NOW };
  switch (shot) {
    case 'home':
      return { route: { name: 'home' }, ...pro };
    case 'mission':
      return { route: { name: 'mission', alarmId: 'a1', mission: { type: 'pushups', reps: 15 }, ringing: true, from: 'home' }, ...pro, repState: { reps: 11, feedback: 'GO_LOWER', inPosition: true } };
    case 'squats':
      return { route: { name: 'mission', alarmId: 'a2', mission: { type: 'squats', reps: 20 }, ringing: true, from: 'home' }, ...pro, repState: { reps: 14, feedback: 'GOOD', inPosition: true } };
    case 'scan':
      return { route: { name: 'mission', alarmId: 'a3', mission: { type: 'scan', reps: 0, scanCode: 'x' }, ringing: true, from: 'home' }, ...pro };
    case 'success':
      return { route: { name: 'success', type: 'pushups', reps: 15, wokeAt: new Date(2026, 11, 21, 6, 32).getTime() }, ...pro };
    case 'edit':
      return { route: { name: 'edit', alarmId: 'a1' }, ...pro };
    case 'paywall':
      return { route: { name: 'paywall', then: 'home' }, state: { ...base, isPro: false } };
    case 'onboarding-paywall':
      return { route: { name: 'paywall', then: 'home', context: 'onboarding' }, state: { ...base, logs: [], isPro: false } };
    case 'settings':
      return { route: { name: 'settings' }, ...pro };
    case 'locked':
      return { route: { name: 'home' }, state: { ...base, isPro: false }, now: NOW };
    case 'free':
      return { route: { name: 'home' }, state: { ...base, logs: logs(1), isPro: false }, now: NOW };
    default:
      return {
        route: { name: 'onboarding', step: shot === 'onboarding' ? undefined : shot === 'pick' ? 'mission' : shot },
        state: { ...defaultState() },
      };
  }
}
