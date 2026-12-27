import { calculateAngle } from "../geometry/angles";
import type { FormCheck, NamedLandmarks } from "../types";
import { InvertedAngleRepExercise } from "./base";
import { averageAngle, point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

export class ShoulderPressAnalyzer extends InvertedAngleRepExercise {
  readonly id = "shoulder_press";
  readonly displayName = "Shoulder press";
  readonly requiredLandmarks = [
    "left_shoulder",
    "right_shoulder",
    "left_elbow",
    "right_elbow",
    "left_wrist",
    "right_wrist",
  ];
  readonly supportedCameraViews = ["front"] as const;
  readonly cameraHint = "Face the camera with both arms visible";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(158, 100, options, 0.45);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const left = calculateAngle(
      point(landmarks, "left_shoulder"),
      point(landmarks, "left_elbow"),
      point(landmarks, "left_wrist"),
    );
    const right = calculateAngle(
      point(landmarks, "right_shoulder"),
      point(landmarks, "right_elbow"),
      point(landmarks, "right_wrist"),
    );
    const leftWrist = point(landmarks, "left_wrist");
    const rightWrist = point(landmarks, "right_wrist");
    const leftShoulder = point(landmarks, "left_shoulder");
    const rightShoulder = point(landmarks, "right_shoulder");
    const overhead =
      leftWrist.y < leftShoulder.y - 0.08 && rightWrist.y < rightShoulder.y - 0.08 ? 1 : 0;
    return {
      primary: this.smoother.push("elbow", averageAngle([left, right])),
      left_elbow: left,
      right_elbow: right,
      overhead,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const left = angles.left_elbow ?? 0;
    const right = angles.right_elbow ?? 0;
    if (Math.abs(left - right) > 22) {
      checks.push({
        penalty: 12,
        feedback: { message: "Press both arms evenly", severity: "warning" },
      });
    }
    if (this.phase === "up" && (angles.overhead ?? 0) < 1) {
      checks.push({
        penalty: 14,
        feedback: { message: "Extend your arms", severity: "info" },
      });
    }
    if (this.phase === "down" && ((angles.primary ?? 180) > 120)) {
      checks.push({
        penalty: 8,
        feedback: { message: "Lower to shoulder height", severity: "info" },
      });
    }
    return checks;
  }
}
