import { Pose, bestPair, distance, sideAngle, tiltFromHorizontal, visible } from './pose';

export type Exercise = 'pushups' | 'squats' | 'jacks';

export type Feedback =
  | 'NO_BODY' // nobody / too few joints in frame
  | 'STEP_BACK' // joints we need are missing
  | 'GET_HORIZONTAL' // push-ups need a plank, not standing arm bends
  | 'STAND_UP' // squats/jacks need a standing body
  | 'GO_LOWER'
  | 'PUSH_UP'
  | 'STAND_TALL'
  | 'ARMS_UP'
  | 'ARMS_DOWN'
  | 'TOO_FAST'
  | 'GOOD';

export interface RepState {
  reps: number;
  phase: 'top' | 'bottom' | 'unknown';
  feedback: Feedback;
  /** 0..1 depth of the current rep, for the progress ring */
  depth: number;
  /** true when the body is positioned correctly for this exercise */
  inPosition: boolean;
}

export interface RepCounterOptions {
  /** Ignore reps faster than this (anti-shake / anti-cheat). */
  minRepMs?: number;
  /** Exponential smoothing factor for the tracked signal, 0..1 (1 = no smoothing). */
  smoothing?: number;
  /** Frames of bad position tolerated before position is considered lost. */
  graceFrames?: number;
}

interface Thresholds {
  /** Signal at or beyond this = bottom of rep */
  bottom: number;
  /** Signal at or beyond this = top of rep */
  top: number;
}

// Joint-angle thresholds with hysteresis. The gap between them stops jitter double-counting.
const PUSHUP: Thresholds = { bottom: 100, top: 150 }; // elbow angle
const SQUAT: Thresholds = { bottom: 105, top: 160 }; // knee angle

export interface RepCounter {
  update(pose: Pose, tMs: number): RepState;
  state(): RepState;
  reset(): void;
}

export function createRepCounter(exercise: Exercise, opts: RepCounterOptions = {}): RepCounter {
  const minRepMs = opts.minRepMs ?? 450;
  const alpha = opts.smoothing ?? 0.6;
  const graceFrames = opts.graceFrames ?? 6;

  let reps = 0;
  let phase: RepState['phase'] = 'unknown';
  let smoothed: number | null = null;
  let lastRepAt = -Infinity;
  let reachedBottomAt = -Infinity;
  let badFrames = 0;
  let feedback: Feedback = 'NO_BODY';
  let depth = 0;
  let inPosition = false;

  const snapshot = (): RepState => ({ reps, phase, feedback, depth, inPosition });

  function smooth(v: number): number {
    smoothed = smoothed === null ? v : alpha * v + (1 - alpha) * smoothed;
    return smoothed;
  }

  function loseFrame(fb: Feedback) {
    badFrames += 1;
    if (badFrames >= graceFrames) {
      inPosition = false;
      feedback = fb;
      // Half-done reps don't carry over once the body leaves the frame.
      if (phase === 'bottom') phase = 'unknown';
      smoothed = null;
    }
  }

  function angleRep(signal: number, t: number, th: Thresholds, lowerFb: Feedback, upperFb: Feedback) {
    const s = smooth(signal);
    depth = clamp01((th.top - s) / (th.top - th.bottom));
    if (phase === 'unknown') {
      // Wait until we see a clear top before counting: starting at the bottom doesn't count.
      if (s >= th.top) phase = 'top';
      feedback = phase === 'top' ? lowerFb : upperFb;
      return;
    }
    if (phase === 'top' && s <= th.bottom) {
      phase = 'bottom';
      reachedBottomAt = t;
      feedback = upperFb;
      return;
    }
    if (phase === 'bottom' && s >= th.top) {
      phase = 'top';
      if (t - lastRepAt >= minRepMs && t - reachedBottomAt >= 120) {
        reps += 1;
        lastRepAt = t;
        feedback = 'GOOD';
      } else {
        feedback = 'TOO_FAST';
      }
      return;
    }
    if (feedback !== 'GOOD' && feedback !== 'TOO_FAST') {
      feedback = phase === 'top' ? lowerFb : upperFb;
    } else if (t - lastRepAt > 900) {
      feedback = phase === 'top' ? lowerFb : upperFb;
    }
  }

  function updatePushup(pose: Pose, t: number) {
    const elbow = sideAngle(pose, ['Shoulder', 'Elbow', 'Wrist']);
    const shoulder = bestPair(pose, 'Shoulder');
    const hip = bestPair(pose, 'Hip');
    if (elbow === null || !shoulder) return loseFrame(countVisible(pose) < 3 ? 'NO_BODY' : 'STEP_BACK');
    // Body must be roughly horizontal (plank). Standing elbow bends don't count.
    if (hip && tiltFromHorizontal(shoulder, hip) > 50) return loseFrame('GET_HORIZONTAL');
    badFrames = 0;
    inPosition = true;
    angleRep(elbow, t, PUSHUP, 'GO_LOWER', 'PUSH_UP');
  }

  function updateSquat(pose: Pose, t: number) {
    const knee = sideAngle(pose, ['Hip', 'Knee', 'Ankle']);
    const shoulder = bestPair(pose, 'Shoulder');
    const hip = bestPair(pose, 'Hip');
    if (knee === null || !hip) return loseFrame(countVisible(pose) < 3 ? 'NO_BODY' : 'STEP_BACK');
    // Torso must be upright-ish (not lying down bending knees).
    if (shoulder && tiltFromHorizontal(shoulder, hip) < 40) return loseFrame('STAND_UP');
    badFrames = 0;
    inPosition = true;
    angleRep(knee, t, SQUAT, 'GO_LOWER', 'STAND_TALL');
  }

  function updateJacks(pose: Pose, t: number) {
    const shoulder = bestPair(pose, 'Shoulder');
    const hip = bestPair(pose, 'Hip');
    const lw = pose.leftWrist;
    const rw = pose.rightWrist;
    const la = pose.leftAnkle;
    const ra = pose.rightAnkle;
    const ls = pose.leftShoulder;
    const rs = pose.rightShoulder;
    if (!shoulder || !hip || !visible(lw) || !visible(rw) || !visible(la) || !visible(ra) || !visible(ls) || !visible(rs)) {
      return loseFrame(countVisible(pose) < 3 ? 'NO_BODY' : 'STEP_BACK');
    }
    if (tiltFromHorizontal(shoulder, hip) < 40) return loseFrame('STAND_UP');
    badFrames = 0;
    inPosition = true;
    const shoulderWidth = Math.max(distance(ls, rs), 0.02);
    const armsUp = lw.y < shoulder.y && rw.y < shoulder.y;
    const armsDown = lw.y > shoulder.y && rw.y > shoulder.y;
    const feetWide = distance(la, ra) > shoulderWidth * 1.4;
    const feetClosed = distance(la, ra) < shoulderWidth * 1.1;
    const open = armsUp && feetWide;
    const closed = armsDown && feetClosed;
    depth = open ? 1 : closed ? 0 : 0.5;
    if (phase === 'unknown') {
      if (closed) phase = 'top';
      feedback = 'ARMS_UP';
      return;
    }
    if (phase === 'top' && open) {
      phase = 'bottom';
      reachedBottomAt = t;
      feedback = 'ARMS_DOWN';
      return;
    }
    if (phase === 'bottom' && closed) {
      phase = 'top';
      if (t - lastRepAt >= Math.min(minRepMs, 350)) {
        reps += 1;
        lastRepAt = t;
        feedback = 'GOOD';
      } else {
        feedback = 'TOO_FAST';
      }
      return;
    }
    if (t - lastRepAt > 900) feedback = phase === 'top' ? 'ARMS_UP' : 'ARMS_DOWN';
  }

  return {
    update(pose, tMs) {
      if (exercise === 'pushups') updatePushup(pose, tMs);
      else if (exercise === 'squats') updateSquat(pose, tMs);
      else updateJacks(pose, tMs);
      return snapshot();
    },
    state: snapshot,
    reset() {
      reps = 0;
      phase = 'unknown';
      smoothed = null;
      lastRepAt = -Infinity;
      reachedBottomAt = -Infinity;
      badFrames = 0;
      feedback = 'NO_BODY';
      depth = 0;
      inPosition = false;
    },
  };
}

function countVisible(pose: Pose): number {
  return Object.values(pose).filter((k) => visible(k)).length;
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

export const FEEDBACK_TEXT: Record<Feedback, string> = {
  NO_BODY: 'Step into view',
  STEP_BACK: 'Move back so your whole body fits',
  GET_HORIZONTAL: 'Get into a plank position',
  STAND_UP: 'Stand up facing the camera',
  GO_LOWER: 'Go lower',
  PUSH_UP: 'Push back up',
  STAND_TALL: 'Stand all the way up',
  ARMS_UP: 'Jump out, arms up',
  ARMS_DOWN: 'Jump back in, arms down',
  TOO_FAST: 'Slow down, full reps only',
  GOOD: 'Nice rep!',
};
