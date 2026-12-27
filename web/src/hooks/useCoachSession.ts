import { useCallback, useEffect, useRef, useState } from "react";
import {
  attachStream,
  cameraErrorMessage,
  startCamera,
  stopStream,
  type FacingMode,
} from "../camera/camera";
import { getCatalogItem } from "../exercises/catalog";
import { createExercise } from "../exercises/registry";
import type { ExerciseAnalyzer } from "../exercises/types";
import { loadSharedLandmarker, type PoseDelegate, type PoseLandmarkerService } from "../pose/landmarker";
import { drawPoseOverlay, drawVideoFrame } from "../pose/overlay";
import { assessPoseQuality, estimateCameraView } from "../pose/quality";
import { createEmptySnapshot, type SessionSnapshot, type SessionStatus } from "../state/session";
import type { AnalysisResult, Feedback } from "../types";
import { useFpsMeter } from "./useFps";

type SourceMode = "camera" | "video";

export function useCoachSession() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<PoseLandmarkerService | null>(null);
  const analyzerRef = useRef<ExerciseAnalyzer>(createExercise("squat"));
  const rafRef = useRef<number>(0);
  const renderFrameRef = useRef<() => void>(() => {});
  const lastVideoTime = useRef(-1);
  const lastTimestamp = useRef(0);
  const pausedRef = useRef(false);
  const runningRef = useRef(false);
  const sourceRef = useRef<SourceMode>("camera");
  const facingRef = useRef<FacingMode>("user");
  const startedAtRef = useRef<number | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const { tick } = useFpsMeter();

  const [exerciseId, setExerciseId] = useState("squat");
  const [status, setStatus] = useState<SessionStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [delegate, setDelegate] = useState<PoseDelegate | null>(null);
  const [fps, setFps] = useState(0);
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [sourceMode, setSourceMode] = useState<SourceMode>("camera");
  const [snapshot, setSnapshot] = useState<SessionSnapshot>(createEmptySnapshot("squat"));
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summary, setSummary] = useState({
    exerciseName: "Squats",
    kind: "reps" as "reps" | "hold",
    reps: 0,
    holdSeconds: 0,
    avgFormScore: null as number | null,
    elapsedSeconds: 0,
  });

  const catalog = getCatalogItem(exerciseId);

  const publish = useCallback((result: AnalysisResult | null, feedback: Feedback[]) => {
    const analyzer = analyzerRef.current;
    const startedAt = startedAtRef.current;
    setSnapshot({
      exerciseId: analyzer.id,
      startedAt,
      elapsedSeconds: startedAt ? (performance.now() - startedAt) / 1000 : 0,
      repetitionCount: analyzer.repetitionCount,
      holdSeconds: result?.holdSeconds ?? 0,
      avgFormScore: result?.avgFormScore ?? null,
      lastResult: result,
      feedback,
    });
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const renderFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = landmarkerRef.current;
    if (!video || !canvas || !landmarker || !runningRef.current) {
      return;
    }

    const width = video.videoWidth || 720;
    const height = video.videoHeight || 1280;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const mirror = sourceRef.current === "camera" && facingRef.current === "user";
    drawVideoFrame(ctx, video, width, height, mirror);

    if (video.readyState >= 2 && video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      const timestampMs = Math.max(performance.now(), lastTimestamp.current + 1);
      lastTimestamp.current = timestampMs;
      const detection = landmarker.detect(video, timestampMs);
      drawPoseOverlay(ctx, detection.rawLandmarks, width, height, mirror);
      setFps(tick());

      if (!pausedRef.current) {
        const quality = assessPoseQuality(detection.landmarks, detection.poseCount);
        if (!quality.ok) {
          const result = analyzerRef.current.analyzeFrame(null, timestampMs);
          publish(result, quality.feedback);
        } else if (detection.landmarks) {
          const view = estimateCameraView(detection.landmarks);
          const supported = analyzerRef.current.supportedCameraViews;
          const result = analyzerRef.current.analyzeFrame(detection.landmarks, timestampMs);
          const feedback = [...result.feedback];
          if (view !== "unknown" && !supported.includes(view) && supported.length === 1) {
            feedback.unshift({
              message:
                supported[0] === "side"
                  ? "Position the camera to your side"
                  : "Face the camera for this exercise",
              severity: "info",
            });
          }
          publish(result, feedback);
        }
      }
    }

    rafRef.current = requestAnimationFrame(() => renderFrameRef.current());
  }, [publish, tick]);

  useEffect(() => {
    renderFrameRef.current = renderFrame;
  }, [renderFrame]);

  const ensureLandmarker = useCallback(async () => {
    if (landmarkerRef.current) {
      return;
    }
    setStatus("loading");
    const service = await loadSharedLandmarker();
    landmarkerRef.current = service;
    setDelegate(service.delegate);
  }, []);

  const startFromCamera = useCallback(
    async (nextFacing: FacingMode = facingRef.current) => {
      try {
        setError(null);
        await ensureLandmarker();
        stopStream(streamRef.current);
        const stream = await startCamera({ facingMode: nextFacing });
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) {
          throw new Error("Camera preview is not ready.");
        }
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
          objectUrlRef.current = null;
        }
        await attachStream(video, stream);
        facingRef.current = nextFacing;
        sourceRef.current = "camera";
        setFacingMode(nextFacing);
        setSourceMode("camera");
        runningRef.current = true;
        pausedRef.current = false;
        startedAtRef.current = startedAtRef.current ?? performance.now();
        setStatus("running");
        stopLoop();
        rafRef.current = requestAnimationFrame(() => renderFrameRef.current());
      } catch (caught) {
        setStatus("error");
        setError(cameraErrorMessage(caught));
      }
    },
    [ensureLandmarker, stopLoop],
  );

  const startFromFile = useCallback(
    async (file: File) => {
      try {
        setError(null);
        await ensureLandmarker();
        stopStream(streamRef.current);
        streamRef.current = null;
        const video = videoRef.current;
        if (!video) {
          throw new Error("Video preview is not ready.");
        }
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
        }
        const url = URL.createObjectURL(file);
        objectUrlRef.current = url;
        video.srcObject = null;
        video.src = url;
        video.muted = true;
        video.loop = true;
        await video.play();
        sourceRef.current = "video";
        setSourceMode("video");
        runningRef.current = true;
        pausedRef.current = false;
        startedAtRef.current = startedAtRef.current ?? performance.now();
        setStatus("running");
        stopLoop();
        rafRef.current = requestAnimationFrame(() => renderFrameRef.current());
      } catch (caught) {
        setStatus("error");
        setError(cameraErrorMessage(caught));
      }
    },
    [ensureLandmarker, stopLoop],
  );

  const pauseToggle = useCallback(() => {
    if (!runningRef.current) {
      return;
    }
    pausedRef.current = !pausedRef.current;
    const video = videoRef.current;
    if (pausedRef.current) {
      video?.pause();
      setStatus("paused");
    } else {
      void video?.play();
      setStatus("running");
    }
  }, []);

  const resetSession = useCallback(() => {
    const analyzer = analyzerRef.current;
    const startedAt = startedAtRef.current;
    setSummary({
      exerciseName: analyzer.displayName,
      kind: analyzer.kind,
      reps: analyzer.repetitionCount,
      holdSeconds: snapshot.holdSeconds,
      avgFormScore: snapshot.avgFormScore,
      elapsedSeconds: startedAt ? (performance.now() - startedAt) / 1000 : 0,
    });
    analyzer.reset();
    startedAtRef.current = runningRef.current ? performance.now() : null;
    setSnapshot(createEmptySnapshot(analyzer.id));
    setSummaryOpen(true);
  }, [snapshot.avgFormScore, snapshot.holdSeconds]);

  const selectExercise = useCallback((id: string) => {
    analyzerRef.current = createExercise(id);
    setExerciseId(id);
    startedAtRef.current = runningRef.current ? performance.now() : null;
    setSnapshot(createEmptySnapshot(id));
  }, []);

  const switchCamera = useCallback(() => {
    const next = facingRef.current === "user" ? "environment" : "user";
    void startFromCamera(next);
  }, [startFromCamera]);

  useEffect(() => {
    void ensureLandmarker()
      .then(() => {
        setStatus((current) => (current === "loading" ? "ready" : current));
      })
      .catch((caught: unknown) => {
        setStatus("error");
        setError(cameraErrorMessage(caught));
      });

    return () => {
      stopLoop();
      stopStream(streamRef.current);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, [ensureLandmarker, stopLoop]);

  return {
    videoRef,
    canvasRef,
    catalog,
    exerciseId,
    status,
    error,
    delegate,
    fps,
    facingMode,
    sourceMode,
    snapshot,
    summary,
    summaryOpen,
    setSummaryOpen,
    startFromCamera,
    startFromFile,
    pauseToggle,
    resetSession,
    selectExercise,
    switchCamera,
  };
}
