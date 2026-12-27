import type { Landmark, NamedLandmarks } from "../types";

export const LANDMARK_INDEX = {
  nose: 0,
  left_eye_inner: 1,
  left_eye: 2,
  left_eye_outer: 3,
  right_eye_inner: 4,
  right_eye: 5,
  right_eye_outer: 6,
  left_ear: 7,
  right_ear: 8,
  mouth_left: 9,
  mouth_right: 10,
  left_shoulder: 11,
  right_shoulder: 12,
  left_elbow: 13,
  right_elbow: 14,
  left_wrist: 15,
  right_wrist: 16,
  left_pinky: 17,
  right_pinky: 18,
  left_index: 19,
  right_index: 20,
  left_thumb: 21,
  right_thumb: 22,
  left_hip: 23,
  right_hip: 24,
  left_knee: 25,
  right_knee: 26,
  left_ankle: 27,
  right_ankle: 28,
  left_heel: 29,
  right_heel: 30,
  left_foot_index: 31,
  right_foot_index: 32,
} as const;

export type LandmarkName = keyof typeof LANDMARK_INDEX;

export const LANDMARK_NAMES = Object.keys(LANDMARK_INDEX) as LandmarkName[];

export const POSE_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 7],
  [0, 4],
  [4, 5],
  [5, 6],
  [6, 8],
  [9, 10],
  [11, 12],
  [11, 13],
  [13, 15],
  [15, 17],
  [15, 19],
  [15, 21],
  [17, 19],
  [12, 14],
  [14, 16],
  [16, 18],
  [16, 20],
  [16, 22],
  [18, 20],
  [11, 23],
  [12, 24],
  [23, 24],
  [23, 25],
  [24, 26],
  [25, 27],
  [26, 28],
  [27, 29],
  [28, 30],
  [29, 31],
  [30, 32],
  [27, 31],
  [28, 32],
];

export const VISIBILITY_THRESHOLD = 0.5;

type RawLandmark = {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
};

export function toNamedLandmarks(raw: RawLandmark[]): NamedLandmarks {
  const named: NamedLandmarks = {};
  for (const name of LANDMARK_NAMES) {
    const index = LANDMARK_INDEX[name];
    const point = raw[index];
    if (!point) {
      named[name] = { x: 0, y: 0, z: 0, visibility: 0 };
      continue;
    }
    named[name] = {
      x: point.x,
      y: point.y,
      z: point.z ?? 0,
      visibility: point.visibility ?? 1,
    };
  }
  return named;
}

export function isVisible(
  landmarks: NamedLandmarks,
  name: string,
  threshold: number = VISIBILITY_THRESHOLD,
): boolean {
  const landmark = landmarks[name];
  return landmark !== undefined && landmark.visibility >= threshold;
}

export function allVisible(
  landmarks: NamedLandmarks,
  names: readonly string[],
  threshold: number = VISIBILITY_THRESHOLD,
): boolean {
  return names.every((name) => isVisible(landmarks, name, threshold));
}

export function missingLandmarks(
  landmarks: NamedLandmarks,
  names: readonly string[],
  threshold: number = VISIBILITY_THRESHOLD,
): string[] {
  return names.filter((name) => !isVisible(landmarks, name, threshold));
}

export function bestSide(landmarks: NamedLandmarks, joints: readonly string[]): "left" | "right" {
  const score = (side: "left" | "right"): number =>
    joints.reduce((sum, joint) => {
      const landmark = landmarks[`${side}_${joint}`];
      return sum + (landmark?.visibility ?? 0);
    }, 0);

  return score("left") >= score("right") ? "left" : "right";
}

export function averageVisibility(landmarks: NamedLandmarks, names: readonly string[]): number {
  if (names.length === 0) {
    return 0;
  }
  const total = names.reduce((sum, name) => sum + (landmarks[name]?.visibility ?? 0), 0);
  return total / names.length;
}

export function requireLandmark(landmarks: NamedLandmarks, name: string): Landmark {
  const landmark = landmarks[name];
  if (!landmark) {
    throw new Error(`Missing landmark ${name}`);
  }
  return landmark;
}

export function xy(landmark: Landmark): { x: number; y: number } {
  return { x: landmark.x, y: landmark.y };
}

export function prettyLandmarkName(name: string): string {
  return name.replaceAll("_", " ");
}
