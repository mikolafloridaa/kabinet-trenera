import ExercisePic from "@/components/ExercisePic";
import { SmallIcon } from "@/components/ui/IconButtons";
import { exerciseName, type T } from "@/lib/cabinet";
import type { Exercise } from "@/lib/trainer";

/** Рядок вправи: малюнок, назва, підходи × повтори, виконано, порядок. */
export default function ExerciseRow({
  t,
  ex,
  canUp,
  canDown,
  onSets,
  onReps,
  onToggle,
  onUp,
  onDown,
  onRemove,
}: {
  t: T;
  ex: Exercise;
  canUp: boolean;
  canDown: boolean;
  onSets: (value: string) => void;
  onReps: (value: string) => void;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-1.5 rounded-xl bg-white p-2">
      <ExercisePic catalogId={ex.catalogId} alt={`${t.movePhoto}: ${exerciseName(t, ex)}`} />
      <span className="min-w-0 flex-1 hyphens-auto break-words text-sm font-medium leading-tight">
        {exerciseName(t, ex)}
      </span>
      <input
        aria-label={t.sets}
        title={t.sets}
        className="w-8 shrink-0 rounded-lg border border-line py-1 text-center"
        inputMode="numeric"
        value={ex.sets}
        onChange={(e) => onSets(e.target.value)}
      />
      <span className="text-xs text-muted" aria-hidden>
        ×
      </span>
      <input
        aria-label={t.reps}
        title={t.reps}
        className="w-8 shrink-0 rounded-lg border border-line py-1 text-center"
        inputMode="numeric"
        value={ex.reps}
        onChange={(e) => onReps(e.target.value)}
      />
      <span className="grid shrink-0 grid-cols-2 gap-0.5">
        <SmallIcon label="↑" disabled={!canUp} onClick={onUp} />
        <span className="flex h-6 w-7 items-center justify-center">
          <input
            type="checkbox"
            aria-label={t.doneLabel}
            title={t.doneLabel}
            className="h-4 w-4"
            checked={ex.done}
            onChange={onToggle}
          />
        </span>
        <SmallIcon label="↓" disabled={!canDown} onClick={onDown} />
        <SmallIcon label="×" onClick={onRemove} />
      </span>
    </li>
  );
}
