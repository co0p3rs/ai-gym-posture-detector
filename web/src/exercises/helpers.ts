import { xy } from "../geometry/landmarks";
import type { NamedLandmarks, Point } from "../types";

export function point(landmarks: NamedLandmarks, name: string): Point {
  const landmark = landmarks[name];
  if (!landmark) {
    return { x: 0, y: 0 };
  }
  return xy(landmark);
}

export function sideName(side: "left" | "right", joint: string): string {
  return `${side}_${joint}`;
}

export function averageAngle(values: number[]): number {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
