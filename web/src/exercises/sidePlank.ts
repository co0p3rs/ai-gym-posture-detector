import { angleWithHorizontal, calculateAngle, verticalOffsetFromLine } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { DurationExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "hip", "ankle"] as const;

export class SidePlankAnalyzer extends DurationExercise {
  readonly id = "side_plank";
  readonly displayName = "Side plank";
  readonly requiredLandmarks = ["left_shoulder", "left_hip", "left_ankle"];
  readonly supportedCameraViews = ["front", "side"] as const;
  readonly cameraHint = "Face the camera so the stacked body line is visible";

  private readonly straightBodyMin = 155;
  private readonly maxBodyTilt = 50;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(options);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    this.side = bestSide(landmarks, JOINTS);
    return JOINTS.map((joint) => `${this.side}_${joint}`);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const side = this.side;
    const body = calculateAngle(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
      point(landmarks, `${side}_ankle`),
    );
    const tilt = angleWithHorizontal(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_ankle`),
    );
    return {
      primary: this.smoother.push("body", body),
      body,
      tilt,
    };
  }

  isHolding(angles: Record<string, number>): boolean {
    return (angles.primary ?? 0) >= this.straightBodyMin && (angles.tilt ?? 90) <= this.maxBodyTilt;
  }

  checkForm(angles: Record<string, number>, landmarks: NamedLandmarks): FormCheck[] {
    const checks: FormCheck[] = [];
    if ((angles.tilt ?? 0) > this.maxBodyTilt) {
      checks.push({
        penalty: 12,
        feedback: { message: "Get into side plank position", severity: "info" },
      });
      return checks;
    }

    if ((angles.primary ?? 180) < this.straightBodyMin) {
      const hip = point(landmarks, `${this.side}_hip`);
      const shoulder = point(landmarks, `${this.side}_shoulder`);
      const ankle = point(landmarks, `${this.side}_ankle`);
      checks.push({
        penalty: 24,
        feedback: {
          message:
            verticalOffsetFromLine(hip, shoulder, ankle) > 0
              ? "Keep your hips aligned"
              : "Lift your hips into a straight line",
          severity: "warning",
        },
      });
    }
    return checks;
  }
}
