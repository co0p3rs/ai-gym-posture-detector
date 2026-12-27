import { POSE_CONNECTIONS } from "../geometry/landmarks";

export type OverlayLandmark = {
  x: number;
  y: number;
  visibility: number;
};

export function drawPoseOverlay(
  ctx: CanvasRenderingContext2D,
  landmarks: OverlayLandmark[],
  width: number,
  height: number,
  mirror: boolean,
): void {
  if (landmarks.length === 0) {
    return;
  }

  const project = (landmark: OverlayLandmark) => ({
    x: (mirror ? 1 - landmark.x : landmark.x) * width,
    y: landmark.y * height,
  });

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const [startIndex, endIndex] of POSE_CONNECTIONS) {
    const start = landmarks[startIndex];
    const end = landmarks[endIndex];
    if (!start || !end || start.visibility < 0.4 || end.visibility < 0.4) {
      continue;
    }
    const a = project(start);
    const b = project(end);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = "rgba(200, 245, 66, 0.9)";
    ctx.lineWidth = Math.max(2, width * 0.004);
    ctx.stroke();
  }

  for (const landmark of landmarks) {
    if (landmark.visibility < 0.4) {
      continue;
    }
    const point = project(landmark);
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.max(3, width * 0.006), 0, Math.PI * 2);
    ctx.fillStyle = "#5eead4";
    ctx.fill();
  }

  ctx.restore();
}

export function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number,
  mirror: boolean,
): void {
  ctx.save();
  if (mirror) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, width, height);
  ctx.restore();
}
