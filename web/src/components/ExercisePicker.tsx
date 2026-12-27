import { EXERCISE_CATALOG } from "../exercises/catalog";

type ExercisePickerProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

export function ExercisePicker({ selectedId, onSelect }: ExercisePickerProps) {
  return (
    <section>
      <div className="mb-3 flex items-end justify-between">
        <h2 className="font-display text-lg font-semibold">Exercise library</h2>
        <p className="text-xs text-slate-400">12 coached movements</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {EXERCISE_CATALOG.map((exercise) => {
          const selected = exercise.id === selectedId;
          return (
            <button
              key={exercise.id}
              type="button"
              onClick={() => onSelect(exercise.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                selected
                  ? "border-lime bg-lime/10"
                  : "border-line bg-panel hover:border-slate-500"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold">{exercise.displayName}</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  {exercise.kind}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{exercise.summary}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
