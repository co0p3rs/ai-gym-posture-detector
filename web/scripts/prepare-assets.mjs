import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wasmSrc = join(root, "node_modules/@mediapipe/tasks-vision/wasm");
const wasmDest = join(root, "public/mediapipe/wasm");
const wasmFiles = [
  "vision_wasm_internal.js",
  "vision_wasm_internal.wasm",
  "vision_wasm_module_internal.js",
  "vision_wasm_module_internal.wasm",
];

mkdirSync(wasmDest, { recursive: true });
for (const file of wasmFiles) {
  const from = join(wasmSrc, file);
  if (!existsSync(from)) {
    throw new Error(`Missing MediaPipe WASM file: ${from}. Run npm install first.`);
  }
  cpSync(from, join(wasmDest, file));
}

const modelDir = join(root, "public/models");
const modelPath = join(modelDir, "pose_landmarker_lite.task");
mkdirSync(modelDir, { recursive: true });

if (!existsSync(modelPath)) {
  const modelUrl =
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
  const response = await fetch(modelUrl);
  if (!response.ok) {
    throw new Error(`Failed to download pose model (${response.status})`);
  }
  writeFileSync(modelPath, Buffer.from(await response.arrayBuffer()));
}

console.log("Prepared MediaPipe WASM runtime and pose landmarker model.");
