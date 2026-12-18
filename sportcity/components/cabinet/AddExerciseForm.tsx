import { PrimaryButton } from "@/components/ui/Buttons";
import { CUSTOM, type CatalogItem, type T } from "@/lib/cabinet";

/** Форма нової вправи. Стан тримає BlockCard. */
export default function AddExerciseForm({
  t,
  catalog,
  picked,
  custom,
  sets,
  reps,
  onPicked,
  onCustom,
  onSets,
  onReps,
  onSave,
}: {
  t: T;
  catalog: CatalogItem[];
  picked: string;
  custom: string;
  sets: string;
  reps: string;
  onPicked: (id: string) => void;
  onCustom: (name: string) => void;
  onSets: (value: string) => void;
  onReps: (value: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="mt-2">
      <select
        className="w-full rounded-2xl border border-line bg-white px-3.5 py-3"
        value={picked}
        onChange={(e) => onPicked(e.target.value)}
      >
        {catalog.map((x) => (
          <option key={x.id} value={x.id}>
            {t.exercises[x.id]}
          </option>
        ))}
        <option value={CUSTOM}>{t.custom}</option>
      </select>
      {picked === CUSTOM ? (
        <input className="w-full rounded-2xl border border-line bg-white px-3.5 py-3 mt-2" value={custom} onChange={(e) => onCustom(e.target.value)} />
      ) : null}
      <label className="mt-2 block text-sm">
        <span className="text-muted">{t.sets}</span>
        <input
          className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
          inputMode="numeric"
          value={sets}
          onChange={(e) => onSets(e.target.value)}
        />
      </label>
      <label className="mt-2 block text-sm">
        <span className="text-muted">{t.reps}</span>
        <input
          className="mt-1 w-full rounded-2xl border border-line bg-white px-3.5 py-3"
          inputMode="numeric"
          value={reps}
          onChange={(e) => onReps(e.target.value)}
        />
      </label>
      <PrimaryButton className="mt-2" onClick={onSave}>
        {t.saveExercise}
      </PrimaryButton>
    </div>
  );
}
