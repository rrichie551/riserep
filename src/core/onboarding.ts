import { DEFAULT_REPS, MissionType } from './alarms';

export interface QuizAnswers {
  snoozeHabit: 'never' | 'sometimes' | 'daily' | 'many';
  wakeHour: number;
  wakeMinute: number;
  goal: 'gym' | 'study' | 'work' | 'discipline';
  fitness: 'beginner' | 'regular' | 'athlete';
  mission: Exclude<MissionType, 'scan'> | 'scan';
}

export interface Plan {
  mission: MissionType;
  reps: number;
  hoursBackPerWeek: number;
  headline: string;
}

const SNOOZE_MINUTES: Record<QuizAnswers['snoozeHabit'], number> = {
  never: 5,
  sometimes: 15,
  daily: 30,
  many: 50,
};

const FITNESS_SCALE: Record<QuizAnswers['fitness'], number> = {
  beginner: 0.6,
  regular: 1,
  athlete: 1.6,
};

const GOAL_TEXT: Record<QuizAnswers['goal'], string> = {
  gym: 'hit the gym before the day starts',
  study: 'get study time in before class',
  work: 'start work clear-headed',
  discipline: 'win the first battle of the day',
};

export function buildPlan(a: QuizAnswers): Plan {
  const mission = a.mission;
  const base = mission === 'scan' ? 0 : DEFAULT_REPS[mission];
  const reps = mission === 'scan' ? 0 : Math.max(5, Math.round((base * FITNESS_SCALE[a.fitness]) / 5) * 5);
  // Time lost to snoozing on weekdays, rounded to half hours.
  const hoursBackPerWeek = Math.round(((SNOOZE_MINUTES[a.snoozeHabit] * 5) / 60) * 2) / 2;
  return {
    mission,
    reps,
    hoursBackPerWeek,
    headline: `Up at ${fmt(a.wakeHour, a.wakeMinute)} to ${GOAL_TEXT[a.goal]}.`,
  };
}

function fmt(h: number, m: number) {
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
