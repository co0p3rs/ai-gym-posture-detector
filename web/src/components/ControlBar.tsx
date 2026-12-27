type ControlBarProps = {
  running: boolean;
  paused: boolean;
  canSwitchCamera: boolean;
  onStart: () => void;
  onPauseToggle: () => void;
  onReset: () => void;
  onSwitchCamera: () => void;
  onUpload: (file: File) => void;
};

export function ControlBar({
  running,
  paused,
  canSwitchCamera,
  onStart,
  onPauseToggle,
  onReset,
  onSwitchCamera,
  onUpload,
}: ControlBarProps) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {!running ? (
        <button
          type="button"
          onClick={onStart}
          className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-ink"
        >
          Enable camera
        </button>
      ) : (
        <button
          type="button"
          onClick={onPauseToggle}
          className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-ink"
        >
          {paused ? "Resume" : "Pause"}
        </button>
      )}
      <button
        type="button"
        onClick={onReset}
        className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-slate-200"
      >
        Reset session
      </button>
      <button
        type="button"
        onClick={onSwitchCamera}
        disabled={!canSwitchCamera}
        className="rounded-full border border-line bg-panel px-4 py-2 text-sm text-slate-200 disabled:opacity-40"
      >
        Switch camera
      </button>
      <label className="cursor-pointer rounded-full border border-line bg-panel px-4 py-2 text-sm text-slate-200">
        Upload video
        <input
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onUpload(file);
            }
            event.target.value = "";
          }}
        />
      </label>
    </div>
  );
}
