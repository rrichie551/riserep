import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { Alarm } from './core/alarms';
import { alarmsActive } from './core/paywall';
import { WakeLog } from './core/streaks';
import { syncAlarms } from './services/alarmService';
import { checkPro, initPurchases, onProChange } from './services/purchases';
import { defaultState, loadState, PersistedState, saveState, Settings } from './storage';

interface Store extends PersistedState {
  ready: boolean;
  isPro: boolean;
  setPro: (v: boolean) => void;
  upsertAlarm: (a: Alarm) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string, enabled: boolean) => void;
  addLog: (l: WakeLog) => void;
  updateSettings: (s: Partial<Settings>) => void;
  resetAll: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, initial }: { children: React.ReactNode; initial?: Partial<PersistedState> & { isPro?: boolean } }) {
  const [state, setState] = useState<PersistedState>(() => ({ ...defaultState(), ...initial }));
  const [ready, setReady] = useState(!!initial);
  const [isPro, setPro] = useState(!!initial?.isPro);
  const loaded = useRef(!!initial);

  useEffect(() => {
    if (initial) return;
    let alive = true;
    (async () => {
      const s = await loadState();
      if (!alive) return;
      setState(s);
      loaded.current = true;
      setReady(true);
      await initPurchases();
      setPro(await checkPro());
    })();
    const off = onProChange(setPro);
    return () => {
      alive = false;
      off();
    };
  }, [initial]);

  // Persist on change, and keep the system alarms in step with the list.
  const lastSynced = useRef<string>('');
  useEffect(() => {
    if (!loaded.current || initial) return;
    saveState(state);
    // After the free mornings, alarms only ring with Pro.
    const armed = alarmsActive(isPro, state.logs.length) ? state.alarms : [];
    const sig = JSON.stringify(armed.map((a) => [a.id, a.hour, a.minute, a.days, a.enabled, a.label, a.mission.type]));
    if (sig !== lastSynced.current) {
      lastSynced.current = sig;
      syncAlarms(armed).catch(() => {});
    }
  }, [state, initial, isPro]);

  const upsertAlarm = useCallback((a: Alarm) => {
    setState((s) => {
      const exists = s.alarms.some((x) => x.id === a.id);
      const alarms = exists ? s.alarms.map((x) => (x.id === a.id ? a : x)) : [...s.alarms, a];
      return { ...s, alarms: alarms.sort((x, y) => x.hour * 60 + x.minute - (y.hour * 60 + y.minute)) };
    });
  }, []);
  const deleteAlarm = useCallback((id: string) => setState((s) => ({ ...s, alarms: s.alarms.filter((a) => a.id !== id) })), []);
  const toggleAlarm = useCallback(
    (id: string, enabled: boolean) => setState((s) => ({ ...s, alarms: s.alarms.map((a) => (a.id === id ? { ...a, enabled } : a)) })),
    [],
  );
  const addLog = useCallback((l: WakeLog) => setState((s) => ({ ...s, logs: [...s.logs, l] })), []);
  const updateSettings = useCallback((p: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } })), []);
  const resetAll = useCallback(() => setState(defaultState()), []);

  const value = useMemo<Store>(
    () => ({ ...state, ready, isPro, setPro, upsertAlarm, deleteAlarm, toggleAlarm, addLog, updateSettings, resetAll }),
    [state, ready, isPro, upsertAlarm, deleteAlarm, toggleAlarm, addLog, updateSettings, resetAll],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
