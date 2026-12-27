import type { Feedback } from "../types";

const TONE: Record<Feedback["severity"], string> = {
  good: "border-lime/30 bg-lime/10 text-lime",
  info: "border-mint/30 bg-mint/10 text-mint",
  warning: "border-warn/30 bg-warn/10 text-warn",
  error: "border-danger/30 bg-danger/10 text-danger",
};

type FeedbackPanelProps = {
  feedback: Feedback[];
  cameraHint: string;
  experimental: boolean;
};

export function FeedbackPanel({ feedback, cameraHint, experimental }: FeedbackPanelProps) {
  return (
    <section className="rounded-[28px] border border-line bg-panel p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold">Live feedback</h2>
        {experimental ? (
          <span className="rounded-full bg-warn/15 px-2 py-1 text-[11px] uppercase tracking-wider text-warn">
            Experimental
          </span>
        ) : null}
      </div>
      <div className="space-y-2">
        {feedback.map((item) => (
          <p key={`${item.severity}-${item.message}`} className={`rounded-2xl border px-3 py-2 text-sm ${TONE[item.severity]}`}>
            {item.message}
          </p>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-400">{cameraHint}</p>
    </section>
  );
}
