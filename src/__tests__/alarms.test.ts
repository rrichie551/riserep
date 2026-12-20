import {
  describeDays,
  formatCountdown,
  formatTime,
  newAlarm,
  nextAlarm,
  nextFireDate,
  resolveMission,
  validateAlarm,
} from '../core/alarms';

// 2026-12-21 is a Monday
const MON_6AM = new Date(2026, 11, 21, 6, 0, 0);

describe('nextFireDate', () => {
  it('rings later today when the time has not passed', () => {
    const d = nextFireDate({ hour: 7, minute: 30, days: [] }, MON_6AM);
    expect(d).toEqual(new Date(2026, 11, 21, 7, 30));
  });
  it('rings tomorrow when today has passed', () => {
    const d = nextFireDate({ hour: 5, minute: 0, days: [] }, MON_6AM);
    expect(d).toEqual(new Date(2026, 11, 22, 5, 0));
  });
  it('never returns the current minute', () => {
    const d = nextFireDate({ hour: 6, minute: 0, days: [] }, MON_6AM);
    expect(d).toEqual(new Date(2026, 11, 22, 6, 0));
  });
  it('skips to the next repeat day', () => {
    // weekends only, from Monday -> Saturday
    const d = nextFireDate({ hour: 9, minute: 0, days: [0, 6] }, MON_6AM);
    expect(d).toEqual(new Date(2026, 11, 26, 9, 0));
  });
  it('handles a week wrap for a single day that already passed today', () => {
    const d = nextFireDate({ hour: 5, minute: 0, days: [1] }, MON_6AM);
    expect(d).toEqual(new Date(2026, 11, 28, 5, 0));
  });
  it('rolls over month and year ends', () => {
    const d = nextFireDate({ hour: 7, minute: 0, days: [] }, new Date(2026, 11, 31, 23, 0));
    expect(d).toEqual(new Date(2027, 0, 1, 7, 0));
  });
});

describe('nextAlarm', () => {
  it('picks the soonest enabled alarm', () => {
    const a = newAlarm({ id: 'a', hour: 8, minute: 0, days: [] });
    const b = newAlarm({ id: 'b', hour: 6, minute: 30, days: [] });
    const c = newAlarm({ id: 'c', hour: 6, minute: 10, days: [], enabled: false });
    expect(nextAlarm([a, b, c], MON_6AM)?.alarm.id).toBe('b');
    expect(nextAlarm([c], MON_6AM)).toBeNull();
  });
});

describe('formatting', () => {
  it('formats 12h and 24h time', () => {
    expect(formatTime(0, 5)).toBe('12:05 AM');
    expect(formatTime(12, 0)).toBe('12:00 PM');
    expect(formatTime(18, 45)).toBe('6:45 PM');
    expect(formatTime(6, 7, true)).toBe('06:07');
  });
  it('formats countdowns', () => {
    expect(formatCountdown(MON_6AM, new Date(2026, 11, 21, 6, 45))).toBe('45 min');
    expect(formatCountdown(MON_6AM, new Date(2026, 11, 21, 8, 0))).toBe('2 h');
    expect(formatCountdown(MON_6AM, new Date(2026, 11, 21, 13, 30))).toBe('7 h 30 min');
  });
  it('describes repeat days', () => {
    expect(describeDays([])).toBe('Once');
    expect(describeDays([1, 2, 3, 4, 5])).toBe('Weekdays');
    expect(describeDays([6, 0])).toBe('Weekends');
    expect(describeDays([0, 1, 2, 3, 4, 5, 6])).toBe('Every day');
    expect(describeDays([3, 1])).toBe('Mon, Wed');
  });
});

describe('validation and missions', () => {
  it('accepts a default alarm', () => {
    expect(validateAlarm(newAlarm())).toBeNull();
  });
  it('rejects bad values', () => {
    expect(validateAlarm(newAlarm({ hour: 24 }))).toMatch(/Hour/);
    expect(validateAlarm(newAlarm({ minute: -1 }))).toMatch(/Minute/);
    expect(validateAlarm(newAlarm({ days: [1, 1] }))).toMatch(/Duplicate/);
    expect(validateAlarm(newAlarm({ mission: { type: 'pushups', reps: 0 } }))).toMatch(/Reps/);
    expect(validateAlarm(newAlarm({ mission: { type: 'scan', reps: 0 } }))).toMatch(/Scan/);
  });
  it('resolves random missions deterministically', () => {
    const m = { type: 'random' as const, reps: 12 };
    expect(resolveMission(m, 0).type).toBe('pushups');
    expect(resolveMission(m, 1).type).toBe('squats');
    expect(resolveMission(m, 2).type).toBe('jacks');
    expect(resolveMission(m, 2).reps).toBe(20);
    expect(resolveMission({ type: 'squats', reps: 9 }, 5)).toEqual({ type: 'squats', reps: 9 });
  });
});
