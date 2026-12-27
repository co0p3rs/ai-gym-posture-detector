import { calculateAngle } from "../geometry/angles";
import { allVisible } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { AngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const LEFT = ["left_hip", "left_knee", "left_ankle"] as const;
const RIGHT = ["right_hip", "right_knee", "right_ankle"] as const;

export class LungeAnalyzer extends AngleRepExercise {
  readonly id = "lunge";
  readonly displayName = "Lunges";
  readonly requiredLandmarks = [...LEFT, ...RIGHT];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Stand side-on so both legs stay visible";

  private readonly goodDepth = 100;
  private frontSide: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(105, 155, options, 0.5);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    const leftReady = allVisible(landmarks, LEFT, this.visibilityThreshold);
    const rightReady = allVisible(landmarks, RIGHT, this.visibilityThreshold);
    if (leftReady && rightReady) {
      return this.requiredLandmarks;
    }
    if (leftReady) {
      return LEFT;
    }
    if (rightReady) {
      return RIGHT;
    }
    return this.requiredLandmarks;
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const leftKnee = calculateAngle(
      point(landmarks, "left_hip"),
      point(landmarks, "left_knee"),
      point(landmarks, "left_ankle"),
    );
    const rightKnee = calculateAngle(
      point(landmarks, "right_hip"),
      point(landmarks, "right_knee"),
      point(landmarks, "right_ankle"),
    );
    this.frontSide = leftKnee <= rightKnee ? "left" : "right";
    const primary = this.frontSide === "left" ? leftKnee : rightKnee;
    return {
      primary: this.smoother.push("front_knee", primary),
      left_knee: leftKnee,
      right_knee: rightKnee,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const knee = angles.primary ?? 180;
    if (this.phase === "down" && knee > this.goodDepth) {
      checks.push({
        penalty: 14,
        feedback: { message: "Go slightly deeper", severity: "info" },
      });
    }
    if (this.phase === "up" && knee < 150) {
      checks.push({
        penalty: 8,
        feedback: { message: "Stand tall between reps", severity: "info" },
      });
    }
    return checks;
  }
}
