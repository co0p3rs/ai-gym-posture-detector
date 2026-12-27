import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { InvertedAngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["ankle", "heel", "foot_index"] as const;

export class CalfRaiseAnalyzer extends InvertedAngleRepExercise {
  readonly id = "calf_raise";
  readonly displayName = "Calf raises";
  readonly requiredLandmarks = ["left_ankle", "left_heel", "left_foot_index"];
  readonly supportedCameraViews = ["side", "rear"] as const;
  readonly cameraHint = "Stand side-on or rear-on with feet fully visible";
  override readonly experimental = true;

  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    // Primary metric is heel lift scaled into a pseudo-angle so the inverted FSM can be reused.
    super(28, 10, options, 0.35);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    this.side = bestSide(landmarks, JOINTS);
    return JOINTS.map((joint) => `${this.side}_${joint}`);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const heel = point(landmarks, `${this.side}_heel`);
    const toe = point(landmarks, `${this.side}_foot_index`);
    const ankle = point(landmarks, `${this.side}_ankle`);
    const heelLift = Math.max(0, toe.y - heel.y);
    const ankleLift = Math.max(0, toe.y - ankle.y);
    const scaled = this.smoother.push("heel", heelLift * 1000);
    return {
      primary: scaled,
      heel_lift: heelLift,
      ankle_lift: ankleLift,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    checks.push({
      penalty: 0,
      feedback: {
        message: "Heel tracking is approximate from a single camera",
        severity: "info",
      },
    });
    if (this.phase === "up" && (angles.heel_lift ?? 0) < 0.03) {
      checks.push({
        penalty: 12,
        feedback: { message: "Rise higher onto your toes", severity: "info" },
      });
    }
    return checks;
  }
}
