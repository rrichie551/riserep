import { Keypoint, Pose } from '../core/pose';

const k = (x: number, y: number, score = 0.9): Keypoint => ({ x, y, score });

/** Side view plank. Elbow angle in degrees; 180 = arms straight. */
export function pushupPose(elbowDeg: number, opts: { score?: number; standing?: boolean } = {}): Pose {
  const s = opts.score ?? 0.9;
  const upper = 0.12;
  const fore = 0.12;
  // Shoulder sits above the wrist; bending the elbow lowers the shoulder.
  const wrist = k(0.3, 0.8, s);
  const theta = (elbowDeg * Math.PI) / 180;
  // Forearm goes straight up from the wrist to the elbow, at a slight forward lean.
  const elbow = k(wrist.x + 0.02, wrist.y - fore, s);
  // Upper arm direction rotated so that angle(wrist, elbow, shoulder) = elbowDeg.
  const fx = wrist.x - elbow.x;
  const fy = wrist.y - elbow.y;
  const flen = Math.hypot(fx, fy);
  const ux = (fx / flen) * Math.cos(theta) - (fy / flen) * Math.sin(theta);
  const uy = (fx / flen) * Math.sin(theta) + (fy / flen) * Math.cos(theta);
  const shoulder = k(elbow.x + ux * upper, elbow.y + uy * upper, s);
  const hip = opts.standing ? k(shoulder.x, shoulder.y + 0.3, s) : k(shoulder.x + 0.3, shoulder.y + 0.04, s);
  const knee = opts.standing ? k(hip.x, hip.y + 0.2, s) : k(hip.x + 0.18, hip.y + 0.03, s);
  const ankle = opts.standing ? k(hip.x, hip.y + 0.4, s) : k(knee.x + 0.18, knee.y + 0.03, s);
  return {
    nose: k(shoulder.x - 0.06, shoulder.y, s),
    leftShoulder: shoulder,
    leftElbow: elbow,
    leftWrist: wrist,
    leftHip: hip,
    leftKnee: knee,
    leftAnkle: ankle,
  };
}

/** Front view standing person; knee angle in degrees (180 = straight legs). */
export function squatPose(kneeDeg: number, score = 0.9): Pose {
  const theta = ((180 - kneeDeg) * Math.PI) / 180;
  const pose: Pose = { nose: k(0.5, 0.15, score) };
  for (const [side, dx] of [
    ['left', -0.08],
    ['right', 0.08],
  ] as const) {
    const ankle = k(0.5 + dx, 0.9, score);
    const knee = k(0.5 + dx, 0.7, score);
    // Thigh rotates forward/back as knee bends; in the 2D projection, project with x shift.
    const hip = k(knee.x + Math.sin(theta) * 0.2, knee.y - Math.cos(theta) * 0.2, score);
    pose[`${side}Ankle`] = ankle;
    pose[`${side}Knee`] = knee;
    pose[`${side}Hip`] = hip;
    pose[`${side}Shoulder`] = k(0.5 + dx * 1.5, hip.y - 0.3, score);
    pose[`${side}Elbow`] = k(0.5 + dx * 1.8, hip.y - 0.15, score);
    pose[`${side}Wrist`] = k(0.5 + dx * 1.8, hip.y - 0.02, score);
  }
  return pose;
}

export function jackPose(open: boolean, score = 0.9): Pose {
  const pose: Pose = { nose: k(0.5, 0.15, score) };
  for (const [side, sign] of [
    ['left', -1],
    ['right', 1],
  ] as const) {
    pose[`${side}Shoulder`] = k(0.5 + sign * 0.08, 0.3, score);
    pose[`${side}Hip`] = k(0.5 + sign * 0.06, 0.55, score);
    pose[`${side}Knee`] = k(0.5 + sign * (open ? 0.12 : 0.06), 0.72, score);
    pose[`${side}Ankle`] = k(0.5 + sign * (open ? 0.18 : 0.05), 0.9, score);
    pose[`${side}Elbow`] = k(0.5 + sign * (open ? 0.16 : 0.1), open ? 0.18 : 0.42, score);
    pose[`${side}Wrist`] = k(0.5 + sign * (open ? 0.14 : 0.1), open ? 0.06 : 0.55, score);
  }
  return pose;
}

/** Feed a sequence of signal values at a given frame interval. */
export function run<T>(
  counter: { update: (p: Pose, t: number) => T },
  frames: Pose[],
  stepMs = 66,
  start = 0,
): T[] {
  return frames.map((f, i) => counter.update(f, start + i * stepMs));
}

/** Smoothly interpolate a value from a to b over n frames. */
export function ramp(a: number, b: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 1)) / n);
}
