import { averageWakeMinutes, bestStreak, currentStreak, dayKey, last7, weeklyScore, WakeLog } from '../core/streaks';

const today = new Date(2026, 11, 21, 9, 0);

function log(daysAgo: number, minutesToWake = 3): WakeLog {
  const d = new Date(2026, 11, 21 - daysAgo, 7, 0);
  return {
    date: dayKey(d),
    alarmId: 'a',
    scheduledAt: d.getTime(),
    completedAt: d.getTime() + minutesToWake * 60000,
    mission: 'pushups',
    reps: 10,
  };
}

describe('streaks', () => {
  it('counts consecutive days ending today', () => {
    expect(currentStreak([log(0), log(1), log(2), log(4)], today)).toBe(3);
  });
  it('keeps yesterday streak alive before today wake', () => {
    expect(currentStreak([log(1), log(2)], today)).toBe(2);
  });
  it('is zero with a gap', () => {
    expect(currentStreak([log(2), log(3)], today)).toBe(0);
    expect(currentStreak([], today)).toBe(0);
  });
  it('finds the best streak across month boundaries', () => {
    expect(bestStreak([log(0), log(1), log(21), log(22), log(23), log(24)])).toBe(4);
  });
  it('scores the week', () => {
    expect(weeklyScore([0, 1, 2, 3, 4, 5, 6].map((d) => log(d, 2)), today)).toBe(100);
    expect(weeklyScore([], today)).toBe(0);
    expect(weeklyScore([log(0, 30)], today)).toBe(9);
  });
  it('averages wake minutes', () => {
    expect(averageWakeMinutes([log(0, 2), log(1, 4)], today)).toBe(3);
    expect(averageWakeMinutes([], today)).toBeNull();
  });
  it('builds the last 7 days strip', () => {
    const strip = last7([log(0), log(3)], today);
    expect(strip).toHaveLength(7);
    expect(strip[6]).toMatchObject({ key: '2026-12-21', done: true, label: 'M' });
    expect(strip[3].done).toBe(true);
    expect(strip[0].done).toBe(false);
  });
});
