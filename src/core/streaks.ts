export interface WakeLog {
  /** Local date the alarm was for, YYYY-MM-DD */
  date: string;
  alarmId: string;
  scheduledAt: number;
  completedAt: number;
  mission: string;
  reps: number;
}

export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/**
 * Consecutive days (ending today, or yesterday if today has no wake yet)
 * with at least one completed wake-up mission.
 */
export function currentStreak(logs: WakeLog[], today: Date): number {
  const days = new Set(logs.map((l) => l.date));
  let cursor = days.has(dayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(logs: WakeLog[]): number {
  const sorted = [...new Set(logs.map((l) => l.date))].sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of sorted) {
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    run = prev && dayKey(addDays(prev, 1)) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

/** Minutes from alarm to mission done, averaged over the last 7 days. */
export function averageWakeMinutes(logs: WakeLog[], today: Date): number | null {
  const since = dayKey(addDays(today, -6));
  const recent = logs.filter((l) => l.date >= since && l.completedAt >= l.scheduledAt);
  if (recent.length === 0) return null;
  const total = recent.reduce((s, l) => s + (l.completedAt - l.scheduledAt) / 60000, 0);
  return Math.round((total / recent.length) * 10) / 10;
}

/** 0-100 score: share of the last 7 days with a completed wake, with a bonus for getting up fast. */
export function weeklyScore(logs: WakeLog[], today: Date): number {
  let score = 0;
  for (let i = 0; i < 7; i++) {
    const key = dayKey(addDays(today, -i));
    const day = logs.filter((l) => l.date === key);
    if (day.length === 0) continue;
    const fastest = Math.min(...day.map((l) => Math.max(0, (l.completedAt - l.scheduledAt) / 60000)));
    score += fastest <= 5 ? 1 : fastest <= 15 ? 0.8 : 0.6;
  }
  return Math.round((score / 7) * 100);
}

export function last7(logs: WakeLog[], today: Date): { key: string; label: string; done: boolean }[] {
  const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const days = new Set(logs.map((l) => l.date));
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(today, -i);
    out.push({ key: dayKey(d), label: labels[d.getDay()], done: days.has(dayKey(d)) });
  }
  return out;
}
