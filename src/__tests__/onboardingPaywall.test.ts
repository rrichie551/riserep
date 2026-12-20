import { buildPlan } from '../core/onboarding';
import { alarmsActive, freeMorningsLeft, PLANS, perWeek, savingsVsMonthly, trialReminderDate } from '../core/paywall';
import { codesMatch, makeStopCode, normalizeCode } from '../core/scan';

describe('onboarding plan', () => {
  it('scales reps to fitness and estimates time saved', () => {
    const p = buildPlan({ snoozeHabit: 'many', wakeHour: 6, wakeMinute: 0, goal: 'gym', fitness: 'beginner', mission: 'pushups' });
    expect(p.reps).toBe(5);
    expect(p.hoursBackPerWeek).toBe(4);
    expect(p.headline).toBe('Up at 6:00 AM to hit the gym before the day starts.');
    const q = buildPlan({ snoozeHabit: 'daily', wakeHour: 7, wakeMinute: 30, goal: 'study', fitness: 'athlete', mission: 'squats' });
    expect(q.reps).toBe(25);
    expect(q.hoursBackPerWeek).toBe(2.5);
  });
  it('has no reps for scan missions', () => {
    expect(buildPlan({ snoozeHabit: 'never', wakeHour: 5, wakeMinute: 0, goal: 'work', fitness: 'regular', mission: 'scan' }).reps).toBe(0);
  });
});

describe('paywall helpers', () => {
  it('only the yearly plan has a trial', () => {
    expect(PLANS.yearly.trialDays).toBe(3);
    expect(PLANS.monthly.trialDays).toBe(0);
  });
  it('computes per-week prices and savings', () => {
    expect(perWeek(29.99, 'yearly')).toBe('$0.58/week');
    expect(perWeek(7.99, 'monthly')).toBe('$1.84/week');
    expect(perWeek(59.99, 'lifetime')).toBeNull();
    expect(perWeek(NaN, 'yearly')).toBeNull();
    expect(savingsVsMonthly(29.99, 7.99)).toBe(69);
    expect(savingsVsMonthly(100, 5)).toBeNull();
  });
  it('reminds a day before the trial ends', () => {
    const start = new Date(2026, 11, 21, 10);
    expect(trialReminderDate(start, 3)).toEqual(new Date(2026, 11, 23, 10));
    expect(trialReminderDate(start, 1)).toBeNull();
  });
  it('gives three free mornings, then alarms need Pro', () => {
    expect(freeMorningsLeft(0)).toBe(3);
    expect(freeMorningsLeft(2)).toBe(1);
    expect(freeMorningsLeft(9)).toBe(0);
    expect(alarmsActive(false, 2)).toBe(true);
    expect(alarmsActive(false, 3)).toBe(false);
    expect(alarmsActive(true, 30)).toBe(true);
  });
});

describe('scan codes', () => {
  it('matches loosely on case and whitespace', () => {
    expect(normalizeCode('  ABC  123 ')).toBe('abc 123');
    expect(codesMatch('Riserep-Stop-1', 'riserep-stop-1 ')).toBe(true);
    expect(codesMatch('a', 'b')).toBe(false);
    expect(codesMatch(undefined, 'a')).toBe(false);
  });
  it('makes stable stop codes', () => {
    expect(makeStopCode(1234)).toBe('riserep-stop-ya');
  });
});
