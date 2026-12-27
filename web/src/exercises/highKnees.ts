import type { FormCheck, NamedLandmarks } from "../types";
import { BaseExerciseAnalyzer } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

type LegPhase = "down" | "up";

export class HighKneesAnalyzer extends BaseExerciseAnalyzer {
  readonly id = "high_knees";
  readonly displayName = "High knees";
  readonly kind = "reps" as const;
  readonly requiredLandmarks = [
    "left_hip",
    "right_hip",
    "left_knee",
    "right_knee",
    "left_ankle",
    "right_ankle",
  ];
  readonly supportedCameraViews = ["front"] as const;
  readonly cameraHint = "Face the camera, full body in frame";

  private leftPhase: LegPhase = "down";
  private rightPhase: LegPhase = "down";
  private lastCountTime = Number.NEGATIVE_INFINITY;

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(options);
    this.phase = "ready";
  }

  override reset(): void {
    super.reset();
    this.phase = "ready";
    this.leftPhase = "down";
    this.rightPhase = "down";
    this.lastCountTime = Number.NEGATIVE_INFINITY;
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const leftHip = point(landmarks, "left_hip");
    const rightHip = point(landmarks, "right_hip");
    const leftKnee = point(landmarks, "left_knee");
    const rightKnee = point(landmarks, "right_knee");
    const leftLift = this.smoother.push("left", leftHip.y - leftKnee.y);
    const rightLift = this.smoother.push("right", rightHip.y - rightKnee.y);
    return {
      primary: Math.max(leftLift, rightLift),
      left_lift: leftLift,
      right_lift: rightLift,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const peak = Math.max(angles.left_lift ?? -1, angles.right_lift ?? -1);
    if (peak > -0.02 && peak < 0.02) {
      checks.push({
        penalty: 12,
        feedback: { message: "Drive your knees higher", severity: "info" },
      });
    }
    return checks;
  }

  updateState(angles: Record<string, number>): void {
    this.leftPhase = this.advanceLeg("left", this.leftPhase, angles.left_lift ?? -1);
    this.rightPhase = this.advanceLeg("right", this.rightPhase, angles.right_lift ?? -1);
    if (this.leftPhase === "up" || this.rightPhase === "up") {
      this.phase = "drive";
    } else {
      this.phase = "ready";
    }
  }

  private advanceLeg(side: "left" | "right", phase: LegPhase, lift: number): LegPhase {
    if (phase === "down" && lift >= 0.015) {
      return "up";
    }
    if (phase === "up" && lift <= -0.06) {
      const now = this.clock();
      if (now - this.lastCountTime >= 0.22) {
        this.reps += 1;
        this.lastCountTime = now;
        if (this.latestFormScore !== null) {
          this.recordRepScore(this.latestFormScore);
        }
      }
      return "down";
    }
    void side;
    return phase;
  }
}
