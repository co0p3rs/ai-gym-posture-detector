import { angleWithHorizontal, calculateAngle } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { InvertedAngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "hip", "knee", "ankle"] as const;

export class GluteBridgeAnalyzer extends InvertedAngleRepExercise {
  readonly id = "glute_bridge";
  readonly displayName = "Glute bridge";
  readonly requiredLandmarks = ["left_shoulder", "left_hip", "left_knee", "left_ankle"];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Lie side-on to the camera, hips and shoulders visible";

  private readonly minLockout = 158;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(160, 135, options, 0.5);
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
    const tilt = angleWithHorizontal(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
    );
    return {
      primary: this.smoother.push("hip", hip),
      hip,
      tilt,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const hip = angles.primary ?? 0;
    if (this.phase === "up" && hip < this.minLockout) {
      checks.push({
        penalty: 14,
        feedback: { message: "Lift your hips a little higher", severity: "info" },
      });
    }
    if ((angles.tilt ?? 0) > 55 && hip < 140) {
      checks.push({
        penalty: 12,
        feedback: { message: "Lie back so the camera can see the hip hinge", severity: "info" },
      });
    }
    return checks;
  }
}
