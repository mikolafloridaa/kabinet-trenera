"use client";

import { useMemo, useState } from "react";
import AddExerciseForm from "@/components/cabinet/AddExerciseForm";
import ExerciseRow from "@/components/cabinet/ExerciseRow";
import { OutlineButton } from "@/components/ui/Buttons";
import { Icon } from "@/components/ui/IconButtons";
import {
  CUSTOM,
  MAX_EXERCISES,
  checkExercise,
  exercisesFor,
  moveItem,
  positiveNumber,
  type T,
} from "@/lib/cabinet";
import type { Exercise, MuscleBlock } from "@/lib/trainer";

/** Блок одного м’яза: вправи, їх порядок і форма нової вправи. */
export default function BlockCard({
  t,
  block,
  onUpdate,
  onRemove,
  onMove,
  canUp,
  canDown,
  onFlash,
}: {
  t: T;
  block: MuscleBlock;
  onUpdate: (b: MuscleBlock) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  canUp: boolean;
  canDown: boolean;
  onFlash: (s: string) => void;
}) {
  const catalog = useMemo(() => exercisesFor(block.muscle), [block.muscle]);
  const [form, setForm] = useState(false);
  const [picked, setPicked] = useState(catalog[0]?.id ?? CUSTOM);
  const [custom, setCustom] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("10");
  const [error, setError] = useState("");

  function addEx() {
    const check = checkExercise(block, catalog, picked, custom, sets, reps);
    if (!check.ok) {
      setError(t[check.error]);
      return;
    }
    onUpdate({ ...block, exercises: [...block.exercises, check.exercise] });
    setError("");
    setForm(false);
    setCustom("");
    setSets("3");
    setReps("10");
    onFlash(t.exAdded);
  }

  function move(i: number, dir: -1 | 1) {
    const next = moveItem(block.exercises, i, dir);
    if (next) onUpdate({ ...block, exercises: next });
  }

  function patchEx(id: string, change: Partial<Exercise> | ((x: Exercise) => Partial<Exercise>)) {
    onUpdate({
      ...block,
      exercises: block.exercises.map((x) =>
        x.id === id ? { ...x, ...(typeof change === "function" ? change(x) : change) } : x,
      ),
    });
  }

  function setCount(id: string, field: "sets" | "reps", value: string) {
    const n = positiveNumber(value);
    if (n === null) {
      setError(field === "sets" ? t.needSets : t.needReps);
      return;
    }
    setError("");
    patchEx(id, { [field]: n });
  }

  return (
    <article className="rounded-xl bg-paper p-3">
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex-1 font-semibold capitalize">{t.muscles[block.muscle]}</h4>
        <Icon disabled={!canUp} onClick={() => onMove(-1)}>
          ↑
        </Icon>
        <Icon disabled={!canDown} onClick={() => onMove(1)}>
          ↓
        </Icon>
        <Icon onClick={onRemove}>×</Icon>
      </div>
      {(block.exercises ?? []).length === 0 ? (
        <p className="mt-2 text-sm text-muted">{t.noExercises}</p>
      ) : (
        <ol className="mt-2 space-y-2">
          {(block.exercises ?? []).map((ex, i) => (
            <ExerciseRow
              key={ex.id}
              t={t}
              ex={ex}
              canUp={i > 0}
              canDown={i < block.exercises.length - 1}
              onSets={(value) => setCount(ex.id, "sets", value)}
              onReps={(value) => setCount(ex.id, "reps", value)}
              onToggle={() => patchEx(ex.id, (x) => ({ done: !x.done }))}
              onUp={() => move(i, -1)}
              onDown={() => move(i, 1)}
              onRemove={() =>
                onUpdate({ ...block, exercises: block.exercises.filter((x) => x.id !== ex.id) })
              }
            />
          ))}
        </ol>
      )}
      <OutlineButton
        className="mt-3 w-full"
        onClick={() => {
          if (block.exercises.length >= MAX_EXERCISES) {
            setError(t.maxTen);
            return;
          }
          setError("");
          setForm(true);
        }}
      >
        {t.addExercise}
      </OutlineButton>
      {form ? (
        <AddExerciseForm
          t={t}
          catalog={catalog}
          picked={picked}
          custom={custom}
          sets={sets}
          reps={reps}
          onPicked={setPicked}
          onCustom={setCustom}
          onSets={setSets}
          onReps={setReps}
          onSave={addEx}
        />
      ) : null}
      {error ? <p className="mt-2 text-sm text-warn">{error}</p> : null}
    </article>
  );
}
