import { describe, expect, it } from "vitest";
import { allVisible, bestSide, missingLandmarks, toNamedLandmarks } from "../src/geometry/landmarks";
import { assessPoseQuality } from "../src/pose/quality";
import { makeLandmarks } from "./helpers";

describe("landmark helpers", () => {
  it("maps 33 MediaPipe points into named landmarks", () => {
    const raw = Array.from({ length: 33 }, (_, index) => ({
      x: index / 100,
      y: 0.5,
      z: 0,
      visibility: 0.9,
    }));
    const named = toNamedLandmarks(raw);
    expect(named.nose?.x).toBe(0);
    expect(named.left_shoulder?.x).toBe(0.11);
    expect(named.right_foot_index?.x).toBe(0.32);
  });

  it("reports missing or low-visibility joints", () => {
    const landmarks = makeLandmarks({ left_hip: [0.5, 0.5] });
    expect(allVisible(landmarks, ["left_hip", "left_knee"])).toBe(false);
    expect(missingLandmarks(landmarks, ["left_hip", "left_knee"])).toEqual(["left_knee"]);
  });

  it("chooses the more visible body side", () => {
    const landmarks = makeLandmarks({ left_hip: [0.5, 0.5], left_knee: [0.5, 0.7] });
    expect(bestSide(landmarks, ["hip", "knee"])).toBe("left");
  });

  it("asks the user to step into frame when no pose is present", () => {
    const quality = assessPoseQuality(null, 0);
    expect(quality.ok).toBe(false);
    expect(quality.feedback[0]?.message).toBe("Position yourself in front of the camera.");
  });

  it("rejects multiple people", () => {
    const quality = assessPoseQuality(makeLandmarks({}), 2);
    expect(quality.ok).toBe(false);
    expect(quality.feedback[0]?.message).toMatch(/one person/i);
  });
});
