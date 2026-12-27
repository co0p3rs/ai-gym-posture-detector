import { distance } from "../geometry/angles";
import type { FormCheck, NamedLandmarks } from "../types";
import { BaseExerciseAnalyzer } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

export class JumpingJackAnalyzer extends BaseExerciseAnalyzer {
  readonly id = "jumping_jack";
  readonly displayName = "Jumping jacks";
  readonly kind = "reps" as const;
  readonly requiredLandmarks = [
    "left_shoulder",
    "right_shoulder",
    "left_wrist",
    "right_wrist",
    "left_hip",
    "right_hip",
    "left_ankle",
    "right_ankle",
  ];
  readonly supportedCameraViews = ["front"] as const;
  readonly cameraHint = "Face the camera with space to jump";

  private readonly openArmMargin = 0.04;
  private readonly closedArmMargin = 0.08;
  private reachedOpen = false;
  private lastCountTime = Number.NEGATIVE_INFINITY;

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(options);
    this.phase = "closed";
  }

  override reset(): void {
    super.reset();
    this.phase = "closed";
    this.reachedOpen = false;
    this.lastCountTime = Number.NEGATIVE_INFINITY;
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const leftWrist = point(landmarks, "left_wrist");
    const rightWrist = point(landmarks, "right_wrist");
    const leftShoulder = point(landmarks, "left_shoulder");
    const rightShoulder = point(landmarks, "right_shoulder");
    const leftAnkle = point(landmarks, "left_ankle");
    const rightAnkle = point(landmarks, "right_ankle");
    const leftHip = point(landmarks, "left_hip");
    const rightHip = point(landmarks, "right_hip");

    const armsUp =
      leftWrist.y < leftShoulder.y - this.openArmMargin &&
      rightWrist.y < rightShoulder.y - this.openArmMargin
        ? 1
        : 0;
    const hipWidth = Math.max(0.04, distance(leftHip, rightHip));
    const stanceRatio = distance(leftAnkle, rightAnkle) / hipWidth;
    const openness = this.smoother.push("openness", armsUp * 0.55 + Math.min(1, stanceRatio / 2.2) * 0.45);

    return {
      primary: openness,
      arms_up: armsUp,
      stance_ratio: stanceRatio,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    if (this.phase === "open" && (angles.arms_up ?? 0) < 1) {
      checks.push({
        penalty: 16,
        feedback: { message: "Raise both arms overhead", severity: "info" },
      });
    }
    if (this.phase === "open" && (angles.stance_ratio ?? 0) < 1.7) {
      checks.push({
        penalty: 14,
        feedback: { message: "Jump your feet wider", severity: "info" },
      });
    }
    return checks;
  }

  updateState(angles: Record<string, number>, landmarks: NamedLandmarks): void {
    const leftWrist = point(landmarks, "left_wrist");
    const rightWrist = point(landmarks, "right_wrist");
    const leftShoulder = point(landmarks, "left_shoulder");
    const rightShoulder = point(landmarks, "right_shoulder");
    const stance = angles.stance_ratio ?? 0;
    const armsOpen =
      leftWrist.y < leftShoulder.y - this.openArmMargin &&
      rightWrist.y < rightShoulder.y - this.openArmMargin;
    const armsClosed =
      leftWrist.y > leftShoulder.y + this.closedArmMargin &&
      rightWrist.y > rightShoulder.y + this.closedArmMargin;

    if (armsOpen && stance >= 1.75) {
      this.phase = "open";
      this.reachedOpen = true;
      return;
    }

    if (armsClosed && stance <= 1.35) {
      if (this.reachedOpen) {
        const now = this.clock();
        if (now - this.lastCountTime >= 0.35) {
          this.reps += 1;
          this.lastCountTime = now;
          if (this.latestFormScore !== null) {
            this.recordRepScore(this.latestFormScore);
          }
        }
        this.reachedOpen = false;
      }
      this.phase = "closed";
      return;
    }

    this.phase = this.reachedOpen ? "closing" : "opening";
  }
}
