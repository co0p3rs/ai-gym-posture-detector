import { CameraInstructions } from "./components/CameraInstructions";
import { CameraStage } from "./components/CameraStage";
import { ControlBar } from "./components/ControlBar";
import { ExercisePicker } from "./components/ExercisePicker";
import { FeedbackPanel } from "./components/FeedbackPanel";
import { Header } from "./components/Header";
import { PrivacyNote } from "./components/PrivacyNote";
import { SessionSummary } from "./components/SessionSummary";
import { StatsPanel } from "./components/StatsPanel";
import { useCoachSession } from "./hooks/useCoachSession";

export default function App() {
  const session = useCoachSession();
  const result = session.snapshot.lastResult;
  const running = session.status === "running" || session.status === "paused";

  return (
    <div className="mx-auto min-h-screen max-w-7xl pb-10">
      <Header delegate={session.delegate} fps={session.fps} />
      <main className="grid gap-4 px-4 sm:px-6 md:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
        <div className="space-y-4">
          <CameraStage
            videoRef={session.videoRef}
            canvasRef={session.canvasRef}
            statusLabel={
              session.status === "loading"
                ? "Loading pose model"
                : session.status === "paused"
                  ? "Paused"
                  : session.status === "running"
                    ? "Live analysis"
                    : "Camera idle"
            }
            hint={session.catalog.cameraHint}
          />
          <ControlBar
            running={running}
            paused={session.status === "paused"}
            canSwitchCamera={session.sourceMode === "camera" && running}
            onStart={() => void session.startFromCamera()}
            onPauseToggle={session.pauseToggle}
            onReset={session.resetSession}
            onSwitchCamera={session.switchCamera}
            onUpload={(file) => void session.startFromFile(file)}
          />
          {session.error ? (
            <p className="rounded-2xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {session.error}
            </p>
          ) : null}
          <ExercisePicker selectedId={session.exerciseId} onSelect={session.selectExercise} />
        </div>
        <div className="space-y-4">
          <StatsPanel
            kind={session.catalog.kind}
            reps={session.snapshot.repetitionCount}
            holdSeconds={session.snapshot.holdSeconds}
            phase={result?.currentPhase ?? "ready"}
            formScore={result?.formScore ?? null}
            grade={result?.grade ?? "—"}
            avgFormScore={session.snapshot.avgFormScore}
          />
          <FeedbackPanel
            feedback={session.snapshot.feedback}
            cameraHint={session.catalog.cameraHint}
            experimental={session.catalog.experimental}
          />
          <CameraInstructions
            hint={session.catalog.cameraHint}
            views={session.catalog.supportedCameraViews}
          />
          <PrivacyNote />
        </div>
      </main>
      <SessionSummary
        open={session.summaryOpen}
        exerciseName={session.summary.exerciseName}
        kind={session.summary.kind}
        reps={session.summary.reps}
        holdSeconds={session.summary.holdSeconds}
        avgFormScore={session.summary.avgFormScore}
        elapsedSeconds={session.summary.elapsedSeconds}
        onClose={() => session.setSummaryOpen(false)}
      />
    </div>
  );
}
