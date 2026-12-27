import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { toNamedLandmarks } from "../geometry/landmarks";
import type { NamedLandmarks } from "../types";

export type PoseDelegate = "GPU" | "CPU";

export type PoseDetection = {
  landmarks: NamedLandmarks | null;
  rawLandmarks: Array<{ x: number; y: number; z: number; visibility: number }>;
  poseCount: number;
};

function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || "./";
  return new URL(`${base}${path}`, window.location.href).href;
}

let sharedService: Promise<PoseLandmarkerService> | null = null;

export function loadSharedLandmarker(): Promise<PoseLandmarkerService> {
  if (!sharedService) {
    sharedService = (async () => {
      const service = new PoseLandmarkerService();
      await service.init();
      return service;
    })().catch((error: unknown) => {
      sharedService = null;
      throw error;
    });
  }
  return sharedService;
}

export class PoseLandmarkerService {
  private landmarker: PoseLandmarker | null = null;
  delegate: PoseDelegate = "GPU";

  async init(): Promise<PoseDelegate> {
    const vision = await FilesetResolver.forVisionTasks(assetUrl("mediapipe/wasm"));
    try {
      this.landmarker = await this.create(vision, "GPU");
      this.delegate = "GPU";
    } catch {
      this.landmarker = await this.create(vision, "CPU");
      this.delegate = "CPU";
    }
    return this.delegate;
  }

  detect(video: HTMLVideoElement, timestampMs: number): PoseDetection {
    if (!this.landmarker) {
      return { landmarks: null, rawLandmarks: [], poseCount: 0 };
    }

    const result = this.landmarker.detectForVideo(video, timestampMs);
    const poseCount = result.landmarks.length;
    const first = result.landmarks[0];
    if (!first) {
      return { landmarks: null, rawLandmarks: [], poseCount };
    }

    const rawLandmarks = first.map((point) => ({
      x: point.x,
      y: point.y,
      z: point.z ?? 0,
      visibility: point.visibility ?? 1,
    }));

    return {
      landmarks: toNamedLandmarks(rawLandmarks),
      rawLandmarks,
      poseCount,
    };
  }

  close(): void {
    this.landmarker?.close();
    this.landmarker = null;
  }

  private create(vision: Awaited<ReturnType<typeof FilesetResolver.forVisionTasks>>, delegate: PoseDelegate) {
    return PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: assetUrl("models/pose_landmarker_lite.task"),
        delegate,
      },
      runningMode: "VIDEO",
      numPoses: 2,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
  }
}
