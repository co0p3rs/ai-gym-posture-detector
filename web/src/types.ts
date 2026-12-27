export type Point = {
  x: number;
  y: number;
};

export type Landmark = {
  x: number;
  y: number;
  z: number;
  visibility: number;
};

export type NamedLandmarks = Record<string, Landmark>;

export type CameraView = "front" | "side" | "rear";

export type FeedbackSeverity = "good" | "info" | "warning" | "error";

export type Feedback = {
  message: string;
  severity: FeedbackSeverity;
};

export type FormCheck = {
  penalty: number;
  feedback: Feedback;
};

export type ExerciseKind = "reps" | "hold";

export type AnalysisResult = {
  repetitionCount: number;
  currentPhase: string;
  formScore: number | null;
  grade: string;
  avgFormScore: number | null;
  feedback: Feedback[];
  angles: Record<string, number>;
  isValidPose: boolean;
  duration: number;
  holdSeconds: number;
};

export type Clock = () => number;

export type PoseFrame = {
  landmarks: NamedLandmarks | null;
  poseCount: number;
  timestampMs: number;
};
