import { formatHold, formatScore } from "../state/session";
import type { ExerciseKind } from "../types";
import { ScoreRing } from "./ScoreRing";

type StatsPanelProps = {
  kind: ExerciseKind;
  reps: number;
  holdSeconds: number;
  phase: string;
  formScore: number | null;
  grade: string;
  avgFormScore: number | null;
};

export function StatsPanel({
  kind,
  reps,
  holdSeconds,
  phase,
  formScore,
  grade,
  avgFormScore,
}: StatsPanelProps) {
  return (
    <section className="grid grid-cols-[1fr_auto] items-center gap-4 rounded-[28px] border border-line bg-panel p-4">
      <div>
        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">
          {kind === "hold" ? "Hold" : "Repetitions"}
        </p>
        <p className="font-display mt-1 text-6xl font-semibold leading-none text-lime">
          {kind === "hold" ? formatHold(holdSeconds) : reps}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-300">
          <span className="rounded-full bg-panel-2 px-3 py-1">Phase: {phase}</span>
          <span className="rounded-full bg-panel-2 px-3 py-1">Avg form: {formatScore(avgFormScore)}</span>
        </div>
      </div>
      <ScoreRing score={formScore} grade={grade} />
    </section>
  );
}
