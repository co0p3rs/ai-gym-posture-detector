import { BicepCurlAnalyzer } from "./bicepCurl";
import { CalfRaiseAnalyzer } from "./calfRaise";
import { EXERCISE_CATALOG } from "./catalog";
import { DeadliftAnalyzer } from "./deadlift";
import { GluteBridgeAnalyzer } from "./gluteBridge";
import { HighKneesAnalyzer } from "./highKnees";
import { JumpingJackAnalyzer } from "./jumpingJack";
import { LungeAnalyzer } from "./lunge";
import { PlankAnalyzer } from "./plank";
import { PushupAnalyzer } from "./pushup";
import { ShoulderPressAnalyzer } from "./shoulderPress";
import { SidePlankAnalyzer } from "./sidePlank";
import { SquatAnalyzer } from "./squat";
import type { ExerciseAnalyzer, ExerciseAnalyzerOptions } from "./types";

const FACTORIES: Record<string, (options?: ExerciseAnalyzerOptions) => ExerciseAnalyzer> = {
  squat: (options) => new SquatAnalyzer(options),
  pushup: (options) => new PushupAnalyzer(options),
  plank: (options) => new PlankAnalyzer(options),
  bicep_curl: (options) => new BicepCurlAnalyzer(options),
  lunge: (options) => new LungeAnalyzer(options),
  deadlift: (options) => new DeadliftAnalyzer(options),
  jumping_jack: (options) => new JumpingJackAnalyzer(options),
  glute_bridge: (options) => new GluteBridgeAnalyzer(options),
  shoulder_press: (options) => new ShoulderPressAnalyzer(options),
  calf_raise: (options) => new CalfRaiseAnalyzer(options),
  side_plank: (options) => new SidePlankAnalyzer(options),
  high_knees: (options) => new HighKneesAnalyzer(options),
};

export function availableExercises(): string[] {
  return EXERCISE_CATALOG.map((item) => item.id);
}

export function createExercise(id: string, options: ExerciseAnalyzerOptions = {}): ExerciseAnalyzer {
  const factory = FACTORIES[id];
  if (!factory) {
    throw new Error(`Unknown exercise '${id}'. Available: ${availableExercises().join(", ")}`);
  }
  return factory(options);
}
