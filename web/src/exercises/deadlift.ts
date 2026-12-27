import { angleWithVertical, calculateAngle } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { AngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "hip", "knee", "ankle"] as const;

export class DeadliftAnalyzer extends AngleRepExercise {
  readonly id = "deadlift";
  readonly displayName = "Deadlift";
  readonly requiredLandmarks = ["left_shoulder", "left_hip", "left_knee", "left_ankle"];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Stand side-on, full body in frame";

  private readonly minHingeBack = 20;
  private readonly lockoutBackLean = 25;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(120, 165, options);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    this.side = bestSide(landmarks, JOINTS);
    return JOINTS.map((joint) => `${this.side}_${joint}`);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const side = this.side;
    const hip = calculateAngle(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
      point(landmarks, `${side}_knee`),
    );
    const knee = calculateAngle(
      point(landmarks, `${side}_hip`),
      point(landmarks, `${side}_knee`),
      point(landmarks, `${side}_ankle`),
    );
    const back = angleWithVertical(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
    );
    return {
      primary: this.smoother.push("hip", hip),
      hip,
      knee,
      back_lean: back,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const hip = angles.primary ?? 180;
    const backLean = angles.back_lean ?? 0;

    if (hip >= 165 && backLean > this.lockoutBackLean) {
      checks.push({
        penalty: 20,
        feedback: { message: "Stand tall at the top", severity: "info" },
      });
    }

    if (this.phase === "down" && backLean < this.minHingeBack) {
      checks.push({
        penalty: 10,
        feedback: { message: "Hinge at the hips", severity: "info" },
      });
    }

    if (this.phase === "down" && backLean > 65) {
      checks.push({
        penalty: 25,
        feedback: { message: "Keep a long torso through the hinge", severity: "warning" },
      });
    }

    return checks;
  }
}
