import { angleWithHorizontal, calculateAngle, verticalOffsetFromLine } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { AngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "elbow", "wrist", "hip", "ankle"] as const;

export class PushupAnalyzer extends AngleRepExercise {
  readonly id = "pushup";
  readonly displayName = "Push-ups";
  readonly requiredLandmarks = [
    "left_shoulder",
    "left_elbow",
    "left_wrist",
    "left_hip",
    "left_ankle",
  ];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Place the camera to your side, full body visible";

  private readonly minBodyLine = 155;
  private readonly maxBodyTilt = 40;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(95, 155, options);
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
      primary: this.smoother.push("elbow", elbow),
      elbow,
      body,
      tilt,
    };
  }

  checkForm(angles: Record<string, number>, landmarks: NamedLandmarks): FormCheck[] {
    const checks: FormCheck[] = [];
    const elbow = angles.primary ?? 180;
    const tilt = angles.tilt ?? 90;
    const body = angles.body ?? 180;

    if (tilt > this.maxBodyTilt) {
      checks.push({
        penalty: 20,
        feedback: { message: "Get into push-up position", severity: "info" },
      });
      return checks;
    }

    if (body < this.minBodyLine) {
      const hip = point(landmarks, `${this.side}_hip`);
      const shoulder = point(landmarks, `${this.side}_shoulder`);
      const ankle = point(landmarks, `${this.side}_ankle`);
      checks.push({
        penalty: 22,
        feedback: {
          message:
            verticalOffsetFromLine(hip, shoulder, ankle) > 0
              ? "Keep your hips aligned"
              : "Lower your hips into a straight line",
          severity: "warning",
        },
      });
    }

    if (this.phase === "up" && elbow < 155) {
      checks.push({
        penalty: 10,
        feedback: { message: "Extend your arms", severity: "info" },
      });
    }

    if (this.phase === "down" && elbow > 110) {
      checks.push({
        penalty: 12,
        feedback: { message: "Lower your chest a little more", severity: "info" },
      });
    }

    return checks;
  }
}
