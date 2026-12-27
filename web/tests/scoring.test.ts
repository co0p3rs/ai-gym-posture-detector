import { describe, expect, it } from "vitest";
import { clampScore, scoreToGrade } from "../src/scoring/formScore";

describe("scoring boundaries", () => {
  it("maps score bands to grades", () => {
    expect(scoreToGrade(95)).toBe("A");
    expect(scoreToGrade(90)).toBe("A");
    expect(scoreToGrade(85)).toBe("B");
    expect(scoreToGrade(80)).toBe("B");
    expect(scoreToGrade(72)).toBe("C");
    expect(scoreToGrade(70)).toBe("C");
    expect(scoreToGrade(61)).toBe("D");
    expect(scoreToGrade(60)).toBe("D");
    expect(scoreToGrade(40)).toBe("F");
  });

  it("clamps scores into 0..100", () => {
    expect(clampScore(140)).toBe(100);
    expect(clampScore(-12)).toBe(0);
    expect(clampScore(76.2)).toBe(76.2);
  });
});
