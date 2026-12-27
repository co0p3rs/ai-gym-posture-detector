import { averageVisibility, isVisible } from "../geometry/landmarks";
import type { Feedback, NamedLandmarks } from "../types";

const CORE_LANDMARKS = [
  "nose",
  "left_shoulder",
  "right_shoulder",
  "left_hip",
  "right_hip",
  "left_knee",
  "right_knee",
  "left_ankle",
  "right_ankle",
] as const;

export type PoseQuality = {
  ok: boolean;
  feedback: Feedback[];
};

export function assessPoseQuality(
  landmarks: NamedLandmarks | null,
  poseCount: number,
): PoseQuality {
  if (poseCount > 1) {
    return {
      ok: false,
      feedback: [
        {
          message: "Only one person should be in the frame",
          severity: "warning",
        },
      ],
    };
  }

  if (!landmarks || poseCount === 0) {
    return {
      ok: false,
      feedback: [
        {
          message: "Position yourself in front of the camera.",
          severity: "info",
        },
      ],
    };
  }

  const visibility = averageVisibility(landmarks, CORE_LANDMARKS);
  if (visibility < 0.35) {
    return {
      ok: false,
      feedback: [
        {
          message: "Improve lighting so your body is clearly visible",
          severity: "warning",
        },
      ],
    };
  }

  const anklesVisible =
    isVisible(landmarks, "left_ankle") || isVisible(landmarks, "right_ankle");
  const shouldersVisible =
    isVisible(landmarks, "left_shoulder") || isVisible(landmarks, "right_shoulder");

  if (!anklesVisible || !shouldersVisible) {
    return {
      ok: false,
      feedback: [
        {
          message: "Move back so your full body is visible",
          severity: "warning",
        },
      ],
    };
  }

  return { ok: true, feedback: [] };
}

export function estimateCameraView(landmarks: NamedLandmarks): "front" | "side" | "unknown" {
  const leftShoulder = landmarks.left_shoulder;
  const rightShoulder = landmarks.right_shoulder;
  const leftHip = landmarks.left_hip;
  const rightHip = landmarks.right_hip;
  if (!leftShoulder || !rightShoulder || !leftHip || !rightHip) {
    return "unknown";
  }

  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
  const hipWidth = Math.abs(leftHip.x - rightHip.x);
  const torso = Math.max(0.08, Math.abs(((leftShoulder.y + rightShoulder.y) / 2) - ((leftHip.y + rightHip.y) / 2)));
  const widthRatio = (shoulderWidth + hipWidth) / 2 / torso;

  if (widthRatio < 0.45) {
    return "side";
  }
  if (widthRatio > 0.7) {
    return "front";
  }
  return "unknown";
}
