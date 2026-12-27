import type { Point } from "../types";

const EPSILON = 1e-8;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Inner angle at pointB (degrees) for the triangle a-b-c. */
export function calculateAngle(pointA: Point, pointB: Point, pointC: Point): number {
  const baX = pointA.x - pointB.x;
  const baY = pointA.y - pointB.y;
  const bcX = pointC.x - pointB.x;
  const bcY = pointC.y - pointB.y;
  const normBA = Math.hypot(baX, baY);
  const normBC = Math.hypot(bcX, bcY);
  if (normBA < EPSILON || normBC < EPSILON) {
    return 0;
  }

  const cosine = clamp((baX * bcX + baY * bcY) / (normBA * normBC), -1, 1);
  return (Math.acos(cosine) * 180) / Math.PI;
}

/**
 * Angle (degrees) of the segment bottom->top relative to vertical.
 * 0 means perfectly upright. Image y grows downward, so "up" is -y.
 */
export function angleWithVertical(top: Point, bottom: Point): number {
  const vx = top.x - bottom.x;
  const vy = top.y - bottom.y;
  const norm = Math.hypot(vx, vy);
  if (norm < EPSILON) {
    return 0;
  }
  const cosine = clamp(-vy / norm, -1, 1);
  return (Math.acos(cosine) * 180) / Math.PI;
}

/**
 * Absolute angle (degrees, 0..90) of segment a-b relative to horizontal.
 * 0 means perfectly flat.
 */
export function angleWithHorizontal(pointA: Point, pointB: Point): number {
  const dx = pointB.x - pointA.x;
  const dy = pointB.y - pointA.y;
  if (Math.abs(dx) < EPSILON && Math.abs(dy) < EPSILON) {
    return 0;
  }
  return Math.abs((Math.atan2(Math.abs(dy), Math.abs(dx)) * 180) / Math.PI);
}

export function distance(pointA: Point, pointB: Point): number {
  return Math.hypot(pointA.x - pointB.x, pointA.y - pointB.y);
}

export function midpoint(pointA: Point, pointB: Point): Point {
  return {
    x: (pointA.x + pointB.x) / 2,
    y: (pointA.y + pointB.y) / 2,
  };
}

/** Signed vertical offset of a point from the line through a-b. Positive = below the line in image space. */
export function verticalOffsetFromLine(point: Point, lineA: Point, lineB: Point): number {
  const midY = (lineA.y + lineB.y) / 2;
  return point.y - midY;
}
