import type { RefObject } from "react";

type CameraStageProps = {
  videoRef: RefObject<HTMLVideoElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  statusLabel: string;
  hint: string;
};

export function CameraStage({ videoRef, canvasRef, statusLabel, hint }: CameraStageProps) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-line bg-black shadow-[0_20px_80px_rgba(0,0,0,0.45)]">
      <video
        ref={videoRef}
        className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-0"
        playsInline
        muted
        autoPlay
      />
      <canvas ref={canvasRef} className="aspect-[3/4] max-h-[72vh] w-full bg-black object-cover sm:aspect-video" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-3">
        <span className="rounded-full bg-black/55 px-3 py-1 text-xs text-slate-200">{statusLabel}</span>
        <span className="rounded-full bg-black/55 px-3 py-1 text-xs text-mint">{hint}</span>
      </div>
    </section>
  );
}
