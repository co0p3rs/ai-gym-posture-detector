export function PrivacyNote() {
  return (
    <p className="px-4 text-xs leading-relaxed text-slate-500 sm:px-6">
      Privacy: video frames are processed locally in your browser and are never stored or sent to a
      server. The app only downloads its own files and the pose detection model.
    </p>
  );
}
