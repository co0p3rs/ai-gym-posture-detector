import { describe, expect, it } from "vitest";
import { availableExercises, createExercise } from "../src/exercises/registry";
import { Clock, feed, makeLandmarks } from "./helpers";

const squatStand = makeLandmarks({
  left_shoulder: [0.5, 0.2],
  left_hip: [0.5, 0.5],
  left_knee: [0.5, 0.7],
  left_ankle: [0.5, 0.9],
});

const squatDeep = makeLandmarks({
  left_shoulder: [0.5, 0.45],
  left_hip: [0.5, 0.55],
  left_knee: [0.6, 0.6],
  left_ankle: [0.5, 0.7],
});

const squatPartial = makeLandmarks({
  left_shoulder: [0.5, 0.28],
  left_hip: [0.5, 0.5],
  left_knee: [0.58, 0.68],
  left_ankle: [0.5, 0.9],
});

describe("exercise registry", () => {
  it("exposes all 12 analyzers", () => {
    expect(availableExercises()).toHaveLength(12);
    for (const id of availableExercises()) {
      const exercise = createExercise(id);
      expect(exercise.id).toBe(id);
      expect(exercise.requiredLandmarks.length).toBeGreaterThan(0);
    }
  });

  it("rejects unknown exercises", () => {
    expect(() => createExercise("backflip")).toThrow(/Unknown exercise/);
  });
});

describe("squat analyzer", () => {
  it("counts one clean repetition", () => {
    const squat = createExercise("squat", { clock: new Clock().now });
    const clock = new Clock();
    const tracked = createExercise("squat", { clock: clock.now });
    feed(tracked, squatStand, 6);
    clock.tick();
    feed(tracked, squatDeep, 6);
    clock.tick();
    const result = feed(tracked, squatStand, 6);
    expect(result.repetitionCount).toBe(1);
    expect(result.currentPhase).toBe("up");
    expect(squat.repetitionCount).toBe(0);
  });

  it("does not count a partial squat", () => {
    const clock = new Clock();
    const squat = createExercise("squat", { clock: clock.now });
    feed(squat, squatStand, 6);
    clock.tick();
    feed(squat, squatPartial, 6);
    clock.tick();
    const result = feed(squat, squatStand, 6);
    expect(result.repetitionCount).toBe(0);
  });

  it("does not score when landmarks are missing", () => {
    const squat = createExercise("squat");
    const result = squat.analyzeFrame(makeLandmarks({}), 0);
    expect(result.isValidPose).toBe(false);
    expect(result.formScore).toBeNull();
  });

  it("resets repetition state", () => {
    const clock = new Clock();
    const squat = createExercise("squat", { clock: clock.now });
    feed(squat, squatStand, 3);
    feed(squat, squatDeep, 6);
    feed(squat, squatStand, 6);
    squat.reset();
    expect(squat.repetitionCount).toBe(0);
    expect(squat.currentPhase).toBe("up");
    expect(squat.formScore).toBeNull();
  });
});

describe("deadlift analyzer", () => {
  it("counts one hip-hinge repetition", () => {
    const clock = new Clock();
    const deadlift = createExercise("deadlift", { clock: clock.now });
    const lockout = makeLandmarks({
      left_shoulder: [0.5, 0.2],
      left_hip: [0.5, 0.5],
      left_knee: [0.5, 0.72],
      left_ankle: [0.5, 0.9],
    });
    const hinge = makeLandmarks({
      left_shoulder: [0.78, 0.42],
      left_hip: [0.5, 0.5],
      left_knee: [0.5, 0.72],
      left_ankle: [0.5, 0.9],
    });
    feed(deadlift, lockout, 6);
    clock.tick();
    feed(deadlift, hinge, 6);
    clock.tick();
    const result = feed(deadlift, lockout, 6);
    expect(result.repetitionCount).toBe(1);
  });
});

describe("plank analyzer", () => {
  it("accumulates hold time while the body stays straight", () => {
    const clock = new Clock();
    const plank = createExercise("plank", { clock: clock.now });
    const hold = makeLandmarks({
      left_shoulder: [0.2, 0.5],
      left_hip: [0.5, 0.52],
      left_ankle: [0.8, 0.54],
    });
    plank.analyzeFrame(hold, 0);
    clock.tick(3);
    const result = plank.analyzeFrame(hold, 33);
    expect(result.currentPhase).toBe("hold");
    expect(result.holdSeconds).toBeCloseTo(3, 5);
  });

  it("flags hip sag and does not treat it as a hold", () => {
    const plank = createExercise("plank", { clock: new Clock().now });
    const sag = makeLandmarks({
      left_shoulder: [0.2, 0.5],
      left_hip: [0.5, 0.64],
      left_ankle: [0.8, 0.54],
    });
    const result = plank.analyzeFrame(sag, 0);
    const messages = result.feedback.map((item) => item.message.toLowerCase()).join(" ");
    expect(messages).toMatch(/hip/);
    expect(result.currentPhase).not.toBe("hold");
  });
});

describe("additional analyzers", () => {
  it("counts a push-up cycle", () => {
    const clock = new Clock();
    const pushup = createExercise("pushup", { clock: clock.now });
    const up = makeLandmarks({
      left_shoulder: [0.25, 0.48],
      left_elbow: [0.25, 0.62],
      left_wrist: [0.25, 0.76],
      left_hip: [0.5, 0.5],
      left_ankle: [0.8, 0.52],
    });
    const down = makeLandmarks({
      left_shoulder: [0.28, 0.58],
      left_elbow: [0.18, 0.62],
      left_wrist: [0.28, 0.7],
      left_hip: [0.52, 0.6],
      left_ankle: [0.8, 0.62],
    });
    feed(pushup, up, 6);
    clock.tick();
    feed(pushup, down, 8);
    clock.tick();
    const result = feed(pushup, up, 8);
    expect(result.isValidPose).toBe(true);
    expect(result.repetitionCount).toBe(1);
  });

  it("counts a bicep curl cycle when the elbow flexes and extends", () => {
    const clock = new Clock();
    const curl = createExercise("bicep_curl", { clock: clock.now });
    const extended = makeLandmarks({
      left_shoulder: [0.45, 0.28],
      left_elbow: [0.45, 0.48],
      left_wrist: [0.45, 0.68],
      left_hip: [0.45, 0.62],
    });
    const flexed = makeLandmarks({
      left_shoulder: [0.45, 0.28],
      left_elbow: [0.45, 0.48],
      left_wrist: [0.5, 0.32],
      left_hip: [0.45, 0.62],
    });
    feed(curl, extended, 6);
    clock.tick();
    feed(curl, flexed, 6);
    clock.tick();
    const result = feed(curl, extended, 6);
    expect(result.repetitionCount).toBe(1);
  });

  it("counts a jumping jack after open and close", () => {
    const clock = new Clock();
    const jack = createExercise("jumping_jack", { clock: clock.now });
    const closed = makeLandmarks({
      left_shoulder: [0.42, 0.3],
      right_shoulder: [0.58, 0.3],
      left_wrist: [0.4, 0.55],
      right_wrist: [0.6, 0.55],
      left_hip: [0.45, 0.55],
      right_hip: [0.55, 0.55],
      left_ankle: [0.46, 0.9],
      right_ankle: [0.54, 0.9],
    });
    const open = makeLandmarks({
      left_shoulder: [0.42, 0.3],
      right_shoulder: [0.58, 0.3],
      left_wrist: [0.34, 0.12],
      right_wrist: [0.66, 0.12],
      left_hip: [0.45, 0.55],
      right_hip: [0.55, 0.55],
      left_ankle: [0.28, 0.9],
      right_ankle: [0.72, 0.9],
    });
    feed(jack, closed, 6);
    clock.tick();
    feed(jack, open, 6);
    clock.tick();
    const result = feed(jack, closed, 6);
    expect(result.repetitionCount).toBe(1);
  });

  it("counts a shoulder press after rack and lockout", () => {
    const clock = new Clock();
    const press = createExercise("shoulder_press", { clock: clock.now });
    const rack = makeLandmarks({
      left_shoulder: [0.4, 0.35],
      right_shoulder: [0.6, 0.35],
      left_elbow: [0.32, 0.42],
      right_elbow: [0.68, 0.42],
      left_wrist: [0.4, 0.36],
      right_wrist: [0.6, 0.36],
    });
    const lockout = makeLandmarks({
      left_shoulder: [0.4, 0.35],
      right_shoulder: [0.6, 0.35],
      left_elbow: [0.4, 0.22],
      right_elbow: [0.6, 0.22],
      left_wrist: [0.4, 0.08],
      right_wrist: [0.6, 0.08],
    });
    feed(press, rack, 6);
    clock.tick();
    feed(press, lockout, 6);
    clock.tick();
    const result = feed(press, rack, 6);
    expect(result.repetitionCount).toBe(1);
  });

  it("counts a glute bridge after hip extension", () => {
    const clock = new Clock();
    const bridge = createExercise("glute_bridge", { clock: clock.now });
    const down = makeLandmarks({
      left_shoulder: [0.22, 0.62],
      left_hip: [0.48, 0.66],
      left_knee: [0.62, 0.5],
      left_ankle: [0.78, 0.66],
    });
    const up = makeLandmarks({
      left_shoulder: [0.22, 0.52],
      left_hip: [0.5, 0.5],
      left_knee: [0.72, 0.5],
      left_ankle: [0.84, 0.66],
    });
    feed(bridge, down, 6);
    clock.tick();
    feed(bridge, up, 8);
    clock.tick();
    const result = feed(bridge, down, 8);
    expect(result.isValidPose).toBe(true);
    expect(result.repetitionCount).toBe(1);
  });

  it("counts high-knee drives", () => {
    const clock = new Clock();
    const knees = createExercise("high_knees", { clock: clock.now });
    const down = makeLandmarks({
      left_hip: [0.45, 0.5],
      right_hip: [0.55, 0.5],
      left_knee: [0.45, 0.7],
      right_knee: [0.55, 0.7],
      left_ankle: [0.45, 0.9],
      right_ankle: [0.55, 0.9],
    });
    const leftUp = makeLandmarks({
      left_hip: [0.45, 0.5],
      right_hip: [0.55, 0.5],
      left_knee: [0.45, 0.46],
      right_knee: [0.55, 0.7],
      left_ankle: [0.45, 0.62],
      right_ankle: [0.55, 0.9],
    });
    feed(knees, down, 6);
    clock.tick(0.3);
    feed(knees, leftUp, 6);
    clock.tick(0.3);
    const result = feed(knees, down, 6);
    expect(result.repetitionCount).toBe(1);
  });

  it("holds a side plank when the body line is straight", () => {
    const clock = new Clock();
    const plank = createExercise("side_plank", { clock: clock.now });
    const hold = makeLandmarks({
      left_shoulder: [0.22, 0.42],
      left_hip: [0.5, 0.5],
      left_ankle: [0.8, 0.58],
    });
    plank.analyzeFrame(hold, 0);
    clock.tick(2);
    const result = plank.analyzeFrame(hold, 33);
    expect(result.currentPhase).toBe("hold");
    expect(result.holdSeconds).toBeCloseTo(2, 5);
  });

  it("marks calf raises experimental and requires foot landmarks", () => {
    const raise = createExercise("calf_raise");
    expect(raise.experimental).toBe(true);
    const result = raise.analyzeFrame(makeLandmarks({ left_ankle: [0.5, 0.8] }), 0);
    expect(result.formScore).toBeNull();
  });

  it("analyzes a lunge pose when both legs are visible", () => {
    const lunge = createExercise("lunge");
    const pose = makeLandmarks({
      left_hip: [0.46, 0.48],
      left_knee: [0.5, 0.66],
      left_ankle: [0.5, 0.88],
      right_hip: [0.54, 0.48],
      right_knee: [0.62, 0.7],
      right_ankle: [0.7, 0.88],
    });
    const result = lunge.analyzeFrame(pose, 0);
    expect(result.isValidPose).toBe(true);
    expect(result.formScore).not.toBeNull();
  });
});
