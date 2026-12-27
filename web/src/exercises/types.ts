import type {
  AnalysisResult,
  CameraView,
  Clock,
  ExerciseKind,
  Feedback,
  FormCheck,
  NamedLandmarks,
} from "../types";

export type ExerciseAnalyzerOptions = {
  clock?: Clock;
  smoothingWindow?: number;
  visibilityThreshold?: number;
};

export interface ExerciseAnalyzer {
  readonly id: string;
  readonly displayName: string;
  readonly kind: ExerciseKind;
  readonly requiredLandmarks: readonly string[];
  readonly supportedCameraViews: readonly CameraView[];
  readonly cameraHint: string;
  readonly experimental: boolean;
  readonly currentPhase: string;
  readonly repetitionCount: number;
  readonly formScore: number | null;
  readonly feedback: Feedback[];
  analyzeFrame(landmarks: NamedLandmarks | null, timestampMs: number): AnalysisResult;
  reset(): void;
}

export type MeasureFn = (landmarks: NamedLandmarks) => Record<string, number>;
export type FormFn = (
  angles: Record<string, number>,
  landmarks: NamedLandmarks,
) => FormCheck[];
