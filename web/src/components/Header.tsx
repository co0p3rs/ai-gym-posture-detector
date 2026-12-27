type HeaderProps = {
  delegate: string | null;
  fps: number;
};

export function Header({ delegate, fps }: HeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4 px-4 pb-3 pt-5 sm:px-6">
      <div>
        <p className="font-display text-xs uppercase tracking-[0.28em] text-lime">AI Fitness Coach</p>
        <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Train with live form cues
        </h1>
        <p className="mt-1 max-w-xl text-sm text-slate-400">
          Camera analysis stays on this device. No account, no upload, no subscription.
        </p>
      </div>
      <div className="rounded-2xl border border-line bg-panel/80 px-3 py-2 text-right text-xs text-slate-300">
        <div>{fps > 0 ? `${fps.toFixed(0)} FPS` : "— FPS"}</div>
        <div className="text-mint">{delegate ? `${delegate} pose` : "Loading model"}</div>
      </div>
    </header>
  );
}
