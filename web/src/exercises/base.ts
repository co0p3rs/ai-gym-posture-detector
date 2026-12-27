import { missingLandmarks, prettyLandmarkName } from "../geometry/landmarks";
import { MovingAverage } from "../geometry/smoothing";
import { average, clampScore, scoreToGrade } from "../scoring/formScore";
import type {
  AnalysisResult,
  CameraView,
  Clock,
  ExerciseKind,
  Feedback,
  FormCheck,
  NamedLandmarks,
} from "../types";
import type { ExerciseAnalyzer, ExerciseAnalyzerOptions } from "./types";

const DEFAULT_CLOCK: Clock = () => performance.now() / 1000;

export abstract class BaseExerciseAnalyzer implements ExerciseAnalyzer {
  abstract readonly id: string;
  abstract readonly displayName: string;
  abstract readonly kind: ExerciseKind;
  abstract readonly requiredLandmarks: readonly string[];
  abstract readonly supportedCameraViews: readonly CameraView[];
  abstract readonly cameraHint: string;
  readonly experimental: boolean = false;

  protected readonly visibilityThreshold: number;
  protected readonly clock: Clock;
  protected readonly smoother: MovingAverage;
  protected phase = "ready";
  protected reps = 0;
  protected latestFormScore: number | null = null;
  protected latestFeedback: Feedback[] = [];
  protected repScores: number[] = [];
  protected avgFormScore: number | null = null;

  constructor(options: ExerciseAnalyzerOptions = {}) {
    this.visibilityThreshold = options.visibilityThreshold ?? 0.5;
    this.clock = options.clock ?? DEFAULT_CLOCK;
    this.smoother = new MovingAverage(options.smoothingWindow ?? 5);
  }

  get currentPhase(): string {
    return this.phase;
  }

  get repetitionCount(): number {
    return this.reps;
  }

  get formScore(): number | null {
    return this.latestFormScore;
  }

  get feedback(): Feedback[] {
    return this.latestFeedback;
  }

  abstract measure(landmarks: NamedLandmarks): Record<string, number>;
  abstract checkForm(angles: Record<string, number>, landmarks: NamedLandmarks): FormCheck[];
  abstract updateState(angles: Record<string, number>, landmarks: NamedLandmarks): void;

  resolveRequired(_landmarks: NamedLandmarks): readonly string[] {
    return this.requiredLandmarks;
  }

  reset(): void {
    this.phase = "ready";
    this.reps = 0;
    this.latestFormScore = null;
    this.latestFeedback = [];
    this.repScores = [];
    this.avgFormScore = null;
    this.smoother.reset();
  }

  analyzeFrame(landmarks: NamedLandmarks | null, _timestampMs: number): AnalysisResult {
    if (!landmarks) {
      return this.invalidResult([
        { message: "Position yourself in front of the camera.", severity: "info" },
      ]);
    }

    const required = this.resolveRequired(landmarks);
    const missing = missingLandmarks(landmarks, required, this.visibilityThreshold);
    if (missing.length > 0) {
      const pretty = missing.map(prettyLandmarkName).join(", ");
      return this.invalidResult([
        { message: "Move back so your full body is visible", severity: "warning" },
        { message: `Can't see: ${pretty}`, severity: "error" },
      ]);
    }

    const angles = this.measure(landmarks);
    const checks = this.checkForm(angles, landmarks);
    const penalty = checks.reduce((sum, check) => sum + check.penalty, 0);
    this.latestFormScore = clampScore(100 - penalty);
    const previousReps = this.reps;
    this.updateState(angles, landmarks);

    const feedback = checks.map((check) => check.feedback);
    if (this.reps > previousReps) {
      this.latestFeedback = [
        { message: "Full repetition completed", severity: "good" },
        ...feedback.filter((item) => item.severity !== "good"),
      ];
    } else {
      this.latestFeedback =
        feedback.length > 0 ? feedback : [{ message: "Good form", severity: "good" }];
    }

    return this.buildResult(angles, true);
  }

  protected recordRepScore(score: number): void {
    this.repScores.push(score);
    this.avgFormScore = average(this.repScores);
  }

  protected invalidResult(feedback: Feedback[]): AnalysisResult {
    this.latestFormScore = null;
    this.latestFeedback = feedback;
    return this.buildResult({}, false);
  }

  protected buildResult(angles: Record<string, number>, isValidPose: boolean): AnalysisResult {
    return {
      repetitionCount: this.reps,
      currentPhase: this.phase,
      formScore: isValidPose ? this.latestFormScore : null,
      grade: isValidPose && this.latestFormScore !== null ? scoreToGrade(this.latestFormScore) : "—",
      avgFormScore: this.avgFormScore,
      feedback: this.latestFeedback,
      angles,
      isValidPose,
      duration: 0,
      holdSeconds: 0,
    };
  }
}

export abstract class AngleRepExercise extends BaseExerciseAnalyzer {
  readonly kind = "reps" as const;
  protected readonly downAngle: number;
  protected readonly upAngle: number;
  protected readonly minRepSeconds: number;
  private reachedBottom = false;
  private lastCountTime = Number.NEGATIVE_INFINITY;
  private repMinScore = 100;

  constructor(
    downAngle: number,
    upAngle: number,
    options: ExerciseAnalyzerOptions = {},
    minRepSeconds = 0.45,
  ) {
    super(options);
    this.downAngle = downAngle;
    this.upAngle = upAngle;
    this.minRepSeconds = minRepSeconds;
    this.phase = "up";
  }

  override reset(): void {
    super.reset();
    this.phase = "up";
    this.reachedBottom = false;
    this.lastCountTime = Number.NEGATIVE_INFINITY;
    this.repMinScore = 100;
  }

  updateState(angles: Record<string, number>): void {
    const angle = angles.primary ?? 0;
    if (this.phase !== "up" && this.latestFormScore !== null) {
      this.repMinScore = Math.min(this.repMinScore, this.latestFormScore);
    }

    if (angle <= this.downAngle) {
      this.phase = "down";
      this.reachedBottom = true;
      if (this.latestFormScore !== null) {
        this.repMinScore = Math.min(this.repMinScore, this.latestFormScore);
      }
      return;
    }

    if (angle >= this.upAngle) {
      if (this.phase === "down" && this.reachedBottom) {
        const now = this.clock();
        if (now - this.lastCountTime >= this.minRepSeconds) {
          this.reps += 1;
          this.lastCountTime = now;
          this.recordRepScore(this.repMinScore);
        }
        this.reachedBottom = false;
        this.repMinScore = 100;
      }
      this.phase = "up";
      return;
    }

    if (this.phase === "up") {
      this.phase = "descending";
    }
  }
}

export abstract class InvertedAngleRepExercise extends BaseExerciseAnalyzer {
  readonly kind = "reps" as const;
  protected readonly extendedAngle: number;
  protected readonly flexedAngle: number;
  protected readonly minRepSeconds: number;
  private reachedTop = false;
  private armed = false;
  private lastCountTime = Number.NEGATIVE_INFINITY;
  private repMinScore = 100;

  constructor(
    extendedAngle: number,
    flexedAngle: number,
    options: ExerciseAnalyzerOptions = {},
    minRepSeconds = 0.45,
  ) {
    super(options);
    this.extendedAngle = extendedAngle;
    this.flexedAngle = flexedAngle;
    this.minRepSeconds = minRepSeconds;
    this.phase = "down";
  }

  override reset(): void {
    super.reset();
    this.phase = "down";
    this.reachedTop = false;
    this.armed = false;
    this.lastCountTime = Number.NEGATIVE_INFINITY;
    this.repMinScore = 100;
  }

  updateState(angles: Record<string, number>): void {
    const angle = angles.primary ?? 0;
    if (this.phase !== "down" && this.latestFormScore !== null) {
      this.repMinScore = Math.min(this.repMinScore, this.latestFormScore);
    }

    if (angle <= this.flexedAngle) {
      this.armed = true;
    }

    if (angle >= this.extendedAngle && this.armed) {
      this.phase = "up";
      this.reachedTop = true;
      if (this.latestFormScore !== null) {
        this.repMinScore = Math.min(this.repMinScore, this.latestFormScore);
      }
      return;
    }

    if (angle <= this.flexedAngle) {
      if (this.reachedTop) {
        const now = this.clock();
        if (now - this.lastCountTime >= this.minRepSeconds) {
          this.reps += 1;
          this.lastCountTime = now;
          this.recordRepScore(this.repMinScore);
        }
        this.reachedTop = false;
        this.repMinScore = 100;
      }
      this.phase = "down";
      return;
    }

    if (this.phase === "down") {
      this.phase = "ascending";
    }
  }
}

export abstract class DurationExercise extends BaseExerciseAnalyzer {
  readonly kind = "hold" as const;
  private holdStart: number | null = null;
  private accumulatedHold = 0;

  constructor(options: ExerciseAnalyzerOptions = {}) {
    super(options);
    this.phase = "ready";
  }

  abstract isHolding(angles: Record<string, number>, landmarks: NamedLandmarks): boolean;

  override reset(): void {
    super.reset();
    this.phase = "ready";
    this.holdStart = null;
    this.accumulatedHold = 0;
  }

  updateState(): void {
    // Hold timing is applied in analyzeFrame after pose validity is known.
  }

  override analyzeFrame(landmarks: NamedLandmarks | null, timestampMs: number): AnalysisResult {
    const result = super.analyzeFrame(landmarks, timestampMs);
    if (!result.isValidPose) {
      this.pauseHold();
      this.phase = "broken";
      result.currentPhase = this.phase;
      result.holdSeconds = this.currentHoldSeconds();
      result.duration = result.holdSeconds;
      return result;
    }

    const holding = this.isHolding(result.angles, landmarks as NamedLandmarks);
    const now = this.clock();
    if (holding) {
      if (this.holdStart === null) {
        this.holdStart = now;
      }
      this.phase = "hold";
    } else {
      this.pauseHold();
      this.phase = "rest";
    }

    result.currentPhase = this.phase;
    result.holdSeconds = this.currentHoldSeconds();
    result.duration = result.holdSeconds;
    return result;
  }

  private pauseHold(): void {
    if (this.holdStart !== null) {
      this.accumulatedHold += this.clock() - this.holdStart;
      this.holdStart = null;
    }
  }

  private currentHoldSeconds(): number {
    if (this.holdStart === null) {
      return this.accumulatedHold;
    }
    return this.accumulatedHold + (this.clock() - this.holdStart);
  }
}
