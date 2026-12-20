import AsyncStorage from '@react-native-async-storage/async-storage';

import { Alarm } from './core/alarms';
import { QuizAnswers } from './core/onboarding';
import { WakeLog } from './core/streaks';

export interface Settings {
  onboarded: boolean;
  exitOfferShown: boolean;
  use24h: boolean;
  quiz?: QuizAnswers;
  trialStartedAt?: number;
  reviewPrompted?: boolean;
  buddyName?: string;
}

export interface PersistedState {
  version: 1;
  alarms: Alarm[];
  logs: WakeLog[];
  settings: Settings;
}

const KEY = 'riserep.state.v1';

export const defaultState = (): PersistedState => ({
  version: 1,
  alarms: [],
  logs: [],
  settings: { onboarded: false, exitOfferShown: false, use24h: false },
});

export async function loadState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as PersistedState;
    if (parsed.version !== 1 || !Array.isArray(parsed.alarms)) return defaultState();
    return { ...defaultState(), ...parsed, settings: { ...defaultState().settings, ...parsed.settings } };
  } catch {
    return defaultState();
  }
}

export async function saveState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify({ ...state, logs: state.logs.slice(-400) }));
  } catch {
    // Storage full or unavailable: keep running with in-memory state.
  }
}
