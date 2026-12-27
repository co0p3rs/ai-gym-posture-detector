import type { AnalysisResult, Feedback } from "../types";

export type SessionStatus = "idle" | "loading" | "ready" | "running" | "paused" | "error";

export type SessionSnapshot = {
  exerciseId: string;
  startedAt: number | null;
  elapsedSeconds: number;
  repetitionCount: number;
  holdSeconds: number;
  avgFormScore: number | null;
  lastResult: AnalysisResult | null;
  feedback: Feedback[];
};

export function createEmptySnapshot(exerciseId: string): SessionSnapshot {
  return {
    exerciseId,
    startedAt: null,
    elapsedSeconds: 0,
    repetitionCount: 0,
    holdSeconds: 0,
    avgFormScore: null,
    lastResult: null,
    feedback: [{ message: "Position yourself in front of the camera.", severity: "info" }],
  };
}

export function formatHold(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatScore(score: number | null): string {
  return score === null ? "—" : Math.round(score).toString();
}
