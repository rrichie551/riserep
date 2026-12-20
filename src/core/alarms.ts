export type MissionType = 'pushups' | 'squats' | 'jacks' | 'scan' | 'random';

export interface MissionConfig {
  type: MissionType;
  /** Reps for camera missions */
  reps: number;
  /** For scan missions: the code value the user registered */
  scanCode?: string;
  scanLabel?: string;
}

export interface Alarm {
  id: string;
  hour: number; // 0-23
  minute: number; // 0-59
  /** Days of week the alarm repeats, 0 = Sunday ... 6 = Saturday. Empty = one time. */
  days: number[];
  enabled: boolean;
  label: string;
  mission: MissionConfig;
  createdAt: number;
}

export const DAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function validateAlarm(a: Alarm): string | null {
  if (!Number.isInteger(a.hour) || a.hour < 0 || a.hour > 23) return 'Hour must be 0-23';
  if (!Number.isInteger(a.minute) || a.minute < 0 || a.minute > 59) return 'Minute must be 0-59';
  if (a.days.some((d) => !Number.isInteger(d) || d < 0 || d > 6)) return 'Days must be 0-6';
  if (new Set(a.days).size !== a.days.length) return 'Duplicate days';
  if (a.mission.type !== 'scan' && (a.mission.reps < 1 || a.mission.reps > 200)) return 'Reps must be 1-200';
  if (a.mission.type === 'scan' && !a.mission.scanCode) return 'Scan a code first';
  return null;
}

/**
 * Next time this alarm will ring strictly after `now`, using local time
 * (so it follows daylight saving changes the way a wall clock does).
 */
export function nextFireDate(alarm: Pick<Alarm, 'hour' | 'minute' | 'days'>, now: Date): Date {
  for (let offset = 0; offset <= 7; offset++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, alarm.hour, alarm.minute, 0, 0);
    if (d.getTime() <= now.getTime()) continue;
    if (alarm.days.length === 0 || alarm.days.includes(d.getDay())) return d;
  }
  // Unreachable for valid input, but keep a safe fallback.
  return new Date(now.getTime() + 24 * 3600 * 1000);
}

export function nextAlarm(alarms: Alarm[], now: Date): { alarm: Alarm; at: Date } | null {
  let best: { alarm: Alarm; at: Date } | null = null;
  for (const alarm of alarms) {
    if (!alarm.enabled) continue;
    const at = nextFireDate(alarm, now);
    if (!best || at < best.at) best = { alarm, at };
  }
  return best;
}

export function formatTime(hour: number, minute: number, use24h = false): string {
  const mm = String(minute).padStart(2, '0');
  if (use24h) return `${String(hour).padStart(2, '0')}:${mm}`;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:${mm} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatCountdown(from: Date, to: Date): string {
  const mins = Math.max(0, Math.round((to.getTime() - from.getTime()) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m} min`;
}

export function describeDays(days: number[]): string {
  if (days.length === 0) return 'Once';
  if (days.length === 7) return 'Every day';
  const sorted = [...days].sort();
  if (sorted.join() === '1,2,3,4,5') return 'Weekdays';
  if (sorted.join() === '0,6') return 'Weekends';
  return sorted.map((d) => DAY_NAMES[d]).join(', ');
}

export const MISSION_LABEL: Record<MissionType, string> = {
  pushups: 'Push-ups',
  squats: 'Squats',
  jacks: 'Jumping jacks',
  scan: 'Scan to stop',
  random: 'Random',
};

export const DEFAULT_REPS: Record<Exclude<MissionType, 'scan'>, number> = {
  pushups: 10,
  squats: 15,
  jacks: 20,
  random: 12,
};

/** Resolve "random" into a concrete camera mission, deterministic for a given seed (e.g. date). */
export function resolveMission(m: MissionConfig, seed: number): MissionConfig {
  if (m.type !== 'random') return m;
  const options = ['pushups', 'squats', 'jacks'] as const;
  const type = options[Math.abs(Math.floor(seed)) % options.length];
  const scale = m.reps / DEFAULT_REPS.random;
  return { type, reps: Math.max(1, Math.round(DEFAULT_REPS[type] * scale)) };
}

export function newAlarm(partial: Partial<Alarm> = {}, now = Date.now()): Alarm {
  return {
    id: partial.id ?? `a${now.toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
    hour: 7,
    minute: 0,
    days: [1, 2, 3, 4, 5],
    enabled: true,
    label: 'Wake up',
    mission: { type: 'pushups', reps: DEFAULT_REPS.pushups },
    createdAt: now,
    ...partial,
  };
}
