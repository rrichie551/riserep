import { createRepCounter } from '../core/repCounter';
import { jackPose, pushupPose, ramp, run, squatPose } from './poseFixtures';

function pushupReps(n: number, framesPerHalf = 8) {
  const frames = [] as ReturnType<typeof pushupPose>[];
  for (let i = 0; i < 3; i++) frames.push(pushupPose(170));
  for (let r = 0; r < n; r++) {
    for (const a of ramp(170, 80, framesPerHalf)) frames.push(pushupPose(a));
    for (const a of ramp(80, 170, framesPerHalf)) frames.push(pushupPose(a));
  }
  return frames;
}

describe('push-up counter', () => {
  it('counts full push-ups', () => {
    const c = createRepCounter('pushups');
    const out = run(c, pushupReps(5));
    expect(out[out.length - 1].reps).toBe(5);
    expect(out[out.length - 1].inPosition).toBe(true);
  });

  it('does not count half reps', () => {
    const c = createRepCounter('pushups');
    const frames = [pushupPose(170), pushupPose(170)];
    for (let r = 0; r < 5; r++) {
      for (const a of ramp(170, 125, 8)) frames.push(pushupPose(a));
      for (const a of ramp(125, 170, 8)) frames.push(pushupPose(a));
    }
    expect(run(c, frames).pop()!.reps).toBe(0);
  });

  it('does not count arm bends while standing', () => {
    const c = createRepCounter('pushups');
    const frames = [];
    for (let r = 0; r < 4; r++) {
      for (const a of ramp(170, 70, 8)) frames.push(pushupPose(a, { standing: true }));
      for (const a of ramp(70, 170, 8)) frames.push(pushupPose(a, { standing: true }));
    }
    const last = run(c, frames).pop()!;
    expect(last.reps).toBe(0);
    expect(last.feedback).toBe('GET_HORIZONTAL');
  });

  it('rejects reps that are impossibly fast', () => {
    const c = createRepCounter('pushups');
    // 2 frames per half rep at 33ms = ~130ms per rep
    const out = run(c, pushupReps(6, 2), 33);
    expect(out[out.length - 1].reps).toBeLessThan(3);
  });

  it('does not count a rep when starting at the bottom', () => {
    const c = createRepCounter('pushups');
    const frames = [pushupPose(80), pushupPose(80), ...ramp(80, 170, 8).map((a) => pushupPose(a))];
    expect(run(c, frames).pop()!.reps).toBe(0);
  });

  it('asks the user to step into view when nobody is visible', () => {
    const c = createRepCounter('pushups');
    const out = run(c, Array.from({ length: 10 }, () => ({})));
    expect(out.pop()!.feedback).toBe('NO_BODY');
  });

  it('survives a few dropped frames mid-rep', () => {
    const c = createRepCounter('pushups');
    const frames = [pushupPose(170), pushupPose(170), ...ramp(170, 80, 8).map((a) => pushupPose(a))];
    frames.push({}, {}); // two empty frames (below the grace limit)
    frames.push(...ramp(80, 170, 8).map((a) => pushupPose(a)));
    expect(run(c, frames).pop()!.reps).toBe(1);
  });

  it('resets', () => {
    const c = createRepCounter('pushups');
    run(c, pushupReps(2));
    c.reset();
    expect(c.state().reps).toBe(0);
    expect(c.state().phase).toBe('unknown');
  });
});

describe('squat counter', () => {
  it('counts full squats', () => {
    const c = createRepCounter('squats');
    const frames = [squatPose(175), squatPose(175)];
    for (let r = 0; r < 4; r++) {
      frames.push(...ramp(175, 90, 8).map((a) => squatPose(a)));
      frames.push(...ramp(90, 175, 8).map((a) => squatPose(a)));
    }
    expect(run(c, frames).pop()!.reps).toBe(4);
  });

  it('ignores shallow knee bends', () => {
    const c = createRepCounter('squats');
    const frames = [squatPose(175)];
    for (let r = 0; r < 4; r++) {
      frames.push(...ramp(175, 140, 8).map((a) => squatPose(a)));
      frames.push(...ramp(140, 175, 8).map((a) => squatPose(a)));
    }
    expect(run(c, frames).pop()!.reps).toBe(0);
  });
});

describe('jumping jack counter', () => {
  it('counts open-close cycles', () => {
    const c = createRepCounter('jacks');
    const frames = [jackPose(false), jackPose(false)];
    for (let r = 0; r < 6; r++) {
      for (let i = 0; i < 6; i++) frames.push(jackPose(true));
      for (let i = 0; i < 6; i++) frames.push(jackPose(false));
    }
    expect(run(c, frames).pop()!.reps).toBe(6);
  });

  it('does not count arm waves without moving the feet', () => {
    const c = createRepCounter('jacks');
    const frames = [jackPose(false)];
    for (let r = 0; r < 4; r++) {
      const armsOnly = jackPose(true);
      armsOnly.leftAnkle = jackPose(false).leftAnkle;
      armsOnly.rightAnkle = jackPose(false).rightAnkle;
      for (let i = 0; i < 6; i++) frames.push(armsOnly);
      for (let i = 0; i < 6; i++) frames.push(jackPose(false));
    }
    expect(run(c, frames).pop()!.reps).toBe(0);
  });
});
