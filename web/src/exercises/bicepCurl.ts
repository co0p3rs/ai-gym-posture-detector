import { angleWithVertical, calculateAngle } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { AngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "elbow", "wrist", "hip"] as const;

export class BicepCurlAnalyzer extends AngleRepExercise {
  readonly id = "bicep_curl";
  readonly displayName = "Bicep curls";
  readonly requiredLandmarks = ["left_shoulder", "left_elbow", "left_wrist", "left_hip"];
  readonly supportedCameraViews = ["front", "side"] as const;
  readonly cameraHint = "Face the camera or stand side-on with arms visible";

  private readonly fullCurlAngle = 55;
  private readonly maxTorsoSway = 18;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(50, 150, options, 0.4);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    this.side = bestSide(landmarks, JOINTS);
    return JOINTS.map((joint) => `${this.side}_${joint}`);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const side = this.side;
    const elbow = calculateAngle(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_elbow`),
      point(landmarks, `${side}_wrist`),
    );
    const torso = angleWithVertical(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
    );
    return {
      primary: this.smoother.push("elbow", elbow),
      elbow,
      torso,
    };
  }

  checkForm(angles: Record<string, number>): FormCheck[] {
    const checks: FormCheck[] = [];
    const elbow = angles.primary ?? 180;

    if ((angles.torso ?? 0) > this.maxTorsoSway) {
      checks.push({
        penalty: 18,
        feedback: { message: "Keep your torso still", severity: "warning" },
      });
    }

    if (this.phase === "down" && elbow > this.fullCurlAngle) {
      checks.push({
        penalty: 12,
        feedback: { message: "Curl a little higher", severity: "info" },
      });
    }

    if (this.phase === "up" && elbow < 150) {
      checks.push({
        penalty: 8,
        feedback: { message: "Extend your arms", severity: "info" },
      });
    }

    return checks;
  }
}
