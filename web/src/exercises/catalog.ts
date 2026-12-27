import type { CameraView, ExerciseKind } from "../types";

export type ExerciseCatalogItem = {
  id: string;
  displayName: string;
  kind: ExerciseKind;
  summary: string;
  cameraHint: string;
  supportedCameraViews: CameraView[];
  experimental: boolean;
  validationNote: string;
};

export const EXERCISE_CATALOG: ExerciseCatalogItem[] = [
  {
    id: "squat",
    displayName: "Squats",
    kind: "reps",
    summary: "Knee angle, depth, and torso position",
    cameraHint: "Stand side-on, full body in frame",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs side-view camera testing for depth and torso lean.",
  },
  {
    id: "pushup",
    displayName: "Push-ups",
    kind: "reps",
    summary: "Elbow angle and body alignment",
    cameraHint: "Place the camera to your side, full body visible",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs side-view floor testing; elbow flare is not scored.",
  },
  {
    id: "plank",
    displayName: "Plank",
    kind: "hold",
    summary: "Hold timer, hip alignment, body straightness",
    cameraHint: "Place the camera to your side at hip height",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs side-view hold testing for hip sag and pike.",
  },
  {
    id: "bicep_curl",
    displayName: "Bicep curls",
    kind: "reps",
    summary: "Elbow angle and controlled range of motion",
    cameraHint: "Face the camera or stand side-on with arms visible",
    supportedCameraViews: ["front", "side"],
    experimental: false,
    validationNote: "Needs front and side camera testing for curl range.",
  },
  {
    id: "lunge",
    displayName: "Lunges",
    kind: "reps",
    summary: "Knee angles and depth",
    cameraHint: "Stand side-on so both legs stay visible",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs side-view testing; front-view depth is limited.",
  },
  {
    id: "deadlift",
    displayName: "Deadlift",
    kind: "reps",
    summary: "Hip hinge and torso alignment",
    cameraHint: "Stand side-on, full body in frame",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs side-view testing. Torso lean is a 2D proxy, not spinal curvature.",
  },
  {
    id: "jumping_jack",
    displayName: "Jumping jacks",
    kind: "reps",
    summary: "Arm and leg opening",
    cameraHint: "Face the camera with space to jump",
    supportedCameraViews: ["front"],
    experimental: false,
    validationNote: "Needs front-view testing for arm and leg opening.",
  },
  {
    id: "glute_bridge",
    displayName: "Glute bridge",
    kind: "reps",
    summary: "Hip extension from the floor",
    cameraHint: "Lie side-on to the camera, hips and shoulders visible",
    supportedCameraViews: ["side"],
    experimental: false,
    validationNote: "Needs floor-level side-view testing.",
  },
  {
    id: "shoulder_press",
    displayName: "Shoulder press",
    kind: "reps",
    summary: "Arm extension overhead",
    cameraHint: "Face the camera with both arms visible",
    supportedCameraViews: ["front"],
    experimental: false,
    validationNote: "Needs front-view testing for lockout and symmetry.",
  },
  {
    id: "calf_raise",
    displayName: "Calf raises",
    kind: "reps",
    summary: "Heel elevation where measurable",
    cameraHint: "Stand side-on or rear-on with feet fully visible",
    supportedCameraViews: ["side", "rear"],
    experimental: true,
    validationNote: "Experimental. Heel lift is small in 2D and needs close camera validation.",
  },
  {
    id: "side_plank",
    displayName: "Side plank",
    kind: "hold",
    summary: "Hold timer and hip alignment",
    cameraHint: "Face the camera so the stacked body line is visible",
    supportedCameraViews: ["front", "side"],
    experimental: false,
    validationNote: "Needs camera testing for hip drop on both sides.",
  },
  {
    id: "high_knees",
    displayName: "High knees",
    kind: "reps",
    summary: "Knee elevation while marching or running",
    cameraHint: "Face the camera, full body in frame",
    supportedCameraViews: ["front"],
    experimental: false,
    validationNote: "Needs front-view testing for knee height and cadence.",
  },
];

export function getCatalogItem(id: string): ExerciseCatalogItem {
  const item = EXERCISE_CATALOG.find((exercise) => exercise.id === id);
  if (!item) {
    throw new Error(`Unknown exercise '${id}'`);
  }
  return item;
}
