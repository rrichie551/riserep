/** Shared pose types. Coordinates are normalized to the camera frame (0..1), origin top-left, y grows downward. */
export const JOINTS = [
  'nose',
  'leftShoulder',
  'rightShoulder',
  'leftElbow',
  'rightElbow',
  'leftWrist',
  'rightWrist',
  'leftHip',
  'rightHip',
  'leftKnee',
  'rightKnee',
  'leftAnkle',
  'rightAnkle',
] as const;

export type JointName = (typeof JOINTS)[number];

export interface Keypoint {
  x: number;
  y: number;
  /** Confidence 0..1 */
  score: number;
}

export type Pose = Partial<Record<JointName, Keypoint>>;

/** Native modules send `{ name: [x, y, score] }` to keep the bridge payload small. */
export type RawPose = Partial<Record<string, [number, number, number]>>;

export const MIN_SCORE = 0.3;

export function fromRaw(raw: RawPose | null | undefined): Pose {
  const pose: Pose = {};
  if (!raw) return pose;
  for (const name of JOINTS) {
    const v = raw[name];
    if (v && v.length === 3 && v.every((n) => Number.isFinite(n))) {
      pose[name] = { x: v[0], y: v[1], score: v[2] };
    }
  }
  return pose;
}

export function visible(p: Keypoint | undefined, min = MIN_SCORE): p is Keypoint {
  return !!p && p.score >= min;
}

/** Angle ABC in degrees (0..180), with B as the vertex. */
export function angle(a: Keypoint, b: Keypoint, c: Keypoint): number {
  const abx = a.x - b.x;
  const aby = a.y - b.y;
  const cbx = c.x - b.x;
  const cby = c.y - b.y;
  const dot = abx * cbx + aby * cby;
  const mag = Math.hypot(abx, aby) * Math.hypot(cbx, cby);
  if (mag === 0) return 180;
  const cos = Math.min(1, Math.max(-1, dot / mag));
  return (Math.acos(cos) * 180) / Math.PI;
}

/** Angle of the segment a->b from the horizontal, in degrees 0..90. */
export function tiltFromHorizontal(a: Keypoint, b: Keypoint): number {
  const dx = Math.abs(b.x - a.x);
  const dy = Math.abs(b.y - a.y);
  if (dx === 0 && dy === 0) return 0;
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

export function midpoint(a: Keypoint, b: Keypoint): Keypoint {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, score: Math.min(a.score, b.score) };
}

export function distance(a: Keypoint, b: Keypoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Average a joint angle over whichever side(s) the camera can see.
 * Returns null when neither side is visible.
 */
export function sideAngle(
  pose: Pose,
  [a, b, c]: ['Shoulder' | 'Hip', 'Elbow' | 'Knee' | 'Hip', 'Wrist' | 'Ankle' | 'Knee'],
): number | null {
  const values: number[] = [];
  for (const side of ['left', 'right'] as const) {
    const pa = pose[`${side}${a}` as JointName];
    const pb = pose[`${side}${b}` as JointName];
    const pc = pose[`${side}${c}` as JointName];
    if (visible(pa) && visible(pb) && visible(pc)) values.push(angle(pa, pb, pc));
  }
  if (values.length === 0) return null;
  return values.reduce((s, v) => s + v, 0) / values.length;
}

export function bestPair(pose: Pose, a: 'Shoulder' | 'Hip' | 'Ankle' | 'Wrist' | 'Knee'): Keypoint | null {
  const l = pose[`left${a}` as JointName];
  const r = pose[`right${a}` as JointName];
  if (visible(l) && visible(r)) return midpoint(l, r);
  if (visible(l)) return l;
  if (visible(r)) return r;
  return null;
}
