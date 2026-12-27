import { angleWithHorizontal, calculateAngle, verticalOffsetFromLine } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { DurationExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "hip", "ankle"] as const;

export class PlankAnalyzer extends DurationExercise {
  readonly id = "plank";
  readonly displayName = "Plank";
  readonly requiredLandmarks = ["left_shoulder", "left_hip", "left_ankle"];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Place the camera to your side at hip height";

  private readonly straightBodyMin = 160;
  private readonly maxBodyTilt = 35;
  private readonly sagAngle = 165;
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
    const body = angles.primary ?? 180;

    if ((angles.tilt ?? 0) > this.maxBodyTilt) {
      checks.push({
        penalty: 10,
        feedback: { message: "Get into plank position", severity: "info" },
      });
      return checks;
    }

    if (body < this.sagAngle) {
      const hip = point(landmarks, `${this.side}_hip`);
      const shoulder = point(landmarks, `${this.side}_shoulder`);
      const ankle = point(landmarks, `${this.side}_ankle`);
      if (verticalOffsetFromLine(hip, shoulder, ankle) > 0) {
        checks.push({
          penalty: 25,
          feedback: { message: "Keep your hips aligned", severity: "warning" },
        });
      } else {
        checks.push({
          penalty: 20,
          feedback: { message: "Lower your hips into a straight line", severity: "warning" },
        });
      }
    }

    return checks;
  }
}
