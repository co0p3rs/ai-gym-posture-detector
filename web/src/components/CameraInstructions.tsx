type CameraInstructionsProps = {
  hint: string;
  views: readonly string[];
};

export function CameraInstructions({ hint, views }: CameraInstructionsProps) {
  return (
    <section className="rounded-[28px] border border-line bg-panel p-4">
      <h2 className="font-display text-lg font-semibold">Camera setup</h2>
      <ul className="mt-3 space-y-2 text-sm text-slate-300">
        <li>Place the phone or laptop so your full body stays in frame.</li>
        <li>{hint}</li>
        <li>Supported views: {views.join(", ")}</li>
        <li>Use even lighting and keep only one person in view.</li>
      </ul>
    </section>
  );
}
