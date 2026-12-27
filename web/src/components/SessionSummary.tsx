import { formatHold, formatScore } from "../state/session";
import type { ExerciseKind } from "../types";

type SessionSummaryProps = {
  open: boolean;
  exerciseName: string;
  kind: ExerciseKind;
  reps: number;
  holdSeconds: number;
  avgFormScore: number | null;
  elapsedSeconds: number;
  onClose: () => void;
};

export function SessionSummary({
  open,
  exerciseName,
  kind,
  reps,
  holdSeconds,
  avgFormScore,
  elapsedSeconds,
  onClose,
}: SessionSummaryProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-20 grid place-items-end bg-black/60 p-4 sm:place-items-center">
      <div className="w-full max-w-md rounded-[28px] border border-line bg-panel p-5">
        <p className="text-xs uppercase tracking-[0.22em] text-mint">Session summary</p>
        <h2 className="font-display mt-1 text-2xl font-semibold">{exerciseName}</h2>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-2xl bg-panel-2 p-3">
            <dt className="text-slate-400">{kind === "hold" ? "Hold time" : "Reps"}</dt>
            <dd className="font-display text-2xl">{kind === "hold" ? formatHold(holdSeconds) : reps}</dd>
          </div>
          <div className="rounded-2xl bg-panel-2 p-3">
            <dt className="text-slate-400">Average form</dt>
            <dd className="font-display text-2xl">{formatScore(avgFormScore)}</dd>
          </div>
          <div className="rounded-2xl bg-panel-2 p-3 col-span-2">
            <dt className="text-slate-400">Session length</dt>
            <dd className="font-display text-2xl">{formatHold(elapsedSeconds)}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-full bg-lime py-2 text-sm font-semibold text-ink"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
