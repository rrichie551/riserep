import { angle, fromRaw, sideAngle, tiltFromHorizontal } from '../core/pose';
import { pushupPose } from './poseFixtures';

describe('pose math', () => {
  it('computes a right angle', () => {
    expect(angle({ x: 1, y: 0, score: 1 }, { x: 0, y: 0, score: 1 }, { x: 0, y: 1, score: 1 })).toBeCloseTo(90);
  });
  it('computes a straight line as 180', () => {
    expect(angle({ x: -1, y: 0, score: 1 }, { x: 0, y: 0, score: 1 }, { x: 1, y: 0, score: 1 })).toBeCloseTo(180);
  });
  it('handles a zero-length segment without NaN', () => {
    const p = { x: 0, y: 0, score: 1 };
    expect(angle(p, p, p)).toBe(180);
  });
  it('measures tilt from horizontal', () => {
    expect(tiltFromHorizontal({ x: 0, y: 0, score: 1 }, { x: 1, y: 0, score: 1 })).toBeCloseTo(0);
    expect(tiltFromHorizontal({ x: 0, y: 0, score: 1 }, { x: 0, y: 1, score: 1 })).toBeCloseTo(90);
  });
  it('fixture produces the requested elbow angle', () => {
    for (const deg of [70, 90, 120, 170]) {
      expect(sideAngle(pushupPose(deg), ['Shoulder', 'Elbow', 'Wrist'])).toBeCloseTo(deg, 0);
    }
  });
  it('ignores low-confidence joints', () => {
    expect(sideAngle(pushupPose(90, { score: 0.1 }), ['Shoulder', 'Elbow', 'Wrist'])).toBeNull();
  });
  it('parses raw native payloads and drops junk', () => {
    const pose = fromRaw({ nose: [0.5, 0.2, 0.9], leftWrist: [NaN, 1, 1], bogus: [1, 1, 1] } as never);
    expect(pose.nose).toEqual({ x: 0.5, y: 0.2, score: 0.9 });
    expect(pose.leftWrist).toBeUndefined();
    expect(Object.keys(pose)).toEqual(['nose']);
    expect(fromRaw(null)).toEqual({});
  });
});
