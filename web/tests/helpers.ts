import { LANDMARK_NAMES } from "../src/geometry/landmarks";
import type { NamedLandmarks } from "../src/types";

export class Clock {
  t = 0;

  now = (): number => this.t;

  tick(dt = 1): void {
    this.t += dt;
  }
}

export function makeLandmarks(
  coords: Record<string, readonly [number, number]>,
  visibility = 1,
): NamedLandmarks {
  const landmarks: NamedLandmarks = {};
  for (const name of LANDMARK_NAMES) {
    const point = coords[name];
    if (point) {
      landmarks[name] = { x: point[0], y: point[1], z: 0, visibility };
    } else {
      landmarks[name] = { x: 0, y: 0, z: 0, visibility: 0 };
    }
  }
  return landmarks;
}

export function feed<T extends { analyzeFrame: (landmarks: NamedLandmarks, timestampMs: number) => unknown }>(
  exercise: T,
  landmarks: NamedLandmarks,
  frames: number,
) {
  let result: ReturnType<T["analyzeFrame"]> | undefined;
  for (let i = 0; i < frames; i += 1) {
    result = exercise.analyzeFrame(landmarks, i * 33) as ReturnType<T["analyzeFrame"]>;
  }
  return result as ReturnType<T["analyzeFrame"]>;
}
