import { describe, expect, it } from "vitest";
import {
  angleWithHorizontal,
  angleWithVertical,
  calculateAngle,
} from "../src/geometry/angles";

describe("angle calculations", () => {
  it("measures a right angle", () => {
    expect(calculateAngle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(90, 5);
  });

  it("measures a straight line", () => {
    expect(calculateAngle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 })).toBeCloseTo(180, 5);
  });

  it("measures an acute angle", () => {
    expect(calculateAngle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 })).toBeCloseTo(45, 5);
  });

  it("returns zero for a degenerate segment", () => {
    expect(calculateAngle({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 1 })).toBe(0);
  });

  it("measures an equilateral angle", () => {
    expect(
      calculateAngle({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0.5, y: Math.sqrt(3) / 2 }),
    ).toBeCloseTo(60, 1);
  });

  it("treats an upright torso as zero from vertical", () => {
    expect(angleWithVertical({ x: 0.5, y: 0.2 }, { x: 0.5, y: 0.8 })).toBeCloseTo(0, 5);
  });

  it("treats a horizontal torso as 90 from vertical", () => {
    expect(angleWithVertical({ x: 0.8, y: 0.5 }, { x: 0.2, y: 0.5 })).toBeCloseTo(90, 5);
  });

  it("treats a flat segment as zero from horizontal", () => {
    expect(angleWithHorizontal({ x: 0.2, y: 0.5 }, { x: 0.8, y: 0.5 })).toBeCloseTo(0, 5);
  });

  it("treats a vertical segment as 90 from horizontal", () => {
    expect(angleWithHorizontal({ x: 0.5, y: 0.2 }, { x: 0.5, y: 0.8 })).toBeCloseTo(90, 5);
  });
});
