import { angleWithVertical, calculateAngle } from "../geometry/angles";
import { bestSide } from "../geometry/landmarks";
import type { FormCheck, NamedLandmarks } from "../types";
import { AngleRepExercise } from "./base";
import { point } from "./helpers";
import type { ExerciseAnalyzerOptions } from "./types";

const JOINTS = ["shoulder", "hip", "knee", "ankle"] as const;

export class SquatAnalyzer extends AngleRepExercise {
  readonly id = "squat";
  readonly displayName = "Squats";
  readonly requiredLandmarks = ["left_shoulder", "left_hip", "left_knee", "left_ankle"];
  readonly supportedCameraViews = ["side"] as const;
  readonly cameraHint = "Stand side-on, full body in frame";

  private readonly goodDepthAngle = 95;
  private readonly shallowAngle = 140;
  private readonly maxBackLean = 50;
  private readonly kneeOverToe = 0.07;
  private side: "left" | "right" = "left";

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(95, 160, options);
  }

  override resolveRequired(landmarks: NamedLandmarks): readonly string[] {
    this.side = bestSide(landmarks, JOINTS);
    return JOINTS.map((joint) => `${this.side}_${joint}`);
  }

  measure(landmarks: NamedLandmarks): Record<string, number> {
    const side = this.side;
    const knee = calculateAngle(
      point(landmarks, `${side}_hip`),
      point(landmarks, `${side}_knee`),
      point(landmarks, `${side}_ankle`),
    );
    const hip = calculateAngle(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
      point(landmarks, `${side}_knee`),
    );
    const back = angleWithVertical(
      point(landmarks, `${side}_shoulder`),
      point(landmarks, `${side}_hip`),
    );
    return {
      primary: this.smoother.push("knee", knee),
      knee,
      hip,
      back_lean: back,
    };
  }

  checkForm(angles: Record<string, number>, landmarks: NamedLandmarks): FormCheck[] {
    const checks: FormCheck[] = [];
    const knee = angles.primary ?? 180;

    if ((angles.back_lean ?? 0) > this.maxBackLean && knee < 140) {
      const over = (angles.back_lean ?? 0) - this.maxBackLean;
      checks.push({
        penalty: Math.min(30, over * 1.5),
        feedback: { message: "Keep your chest up", severity: "warning" },
      });
    }

    const kneeX = landmarks[`${this.side}_knee`]?.x ?? 0;
    const ankleX = landmarks[`${this.side}_ankle`]?.x ?? 0;
    const overshoot = this.side === "left" ? ankleX - kneeX : kneeX - ankleX;
    if (overshoot > this.kneeOverToe && knee < 140) {
      checks.push({
        penalty: Math.min(25, overshoot * 200),
        feedback: { message: "Keep your knees tracking over your feet", severity: "warning" },
      });
    }

    if (this.phase === "down" && knee > this.goodDepthAngle && knee < this.shallowAngle) {
      checks.push({
        penalty: 15,
        feedback: { message: "Go slightly deeper", severity: "info" },
      });
    }

    return checks;
  }
}
