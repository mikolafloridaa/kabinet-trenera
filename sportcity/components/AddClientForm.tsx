"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { PrimaryButton } from "@/components/ui/Buttons";
import { goalLabel } from "@/components/ui/goals";

// Анкета «Додати клієнта» за docs/FORMS.md.

const GOALS = ["lose", "gain", "keep"] as const;
type Goal = (typeof GOALS)[number];

const SIZES = [
  { key: "arm", label: "Рука" },
  { key: "leg", label: "Нога" },
  { key: "waist", label: "Талія" },
  { key: "shoulders", label: "Плечі" },
  { key: "chest", label: "Груди" },
] as const;
type SizeKey = (typeof SIZES)[number]["key"];
type FieldKey = "name" | "goal" | "date" | "kg" | SizeKey;

export type NewMeasure = { date: string; kg: number } & Partial<Record<SizeKey, number>>;
export type NewClient = { name: string; goal: Goal; measure: NewMeasure | null };

const MSG = {
  name: "Вкажіть ім’я клієнта.",
  goal: "Оберіть ціль.",
  future: "Дата не може бути з майбутнього.",
  positive: "Вага і розміри мають бути більшими за нуль.",
  noWeight: "Клієнта додано. Вимір без ваги не збережено.",
};

const emptySizes = (): Record<SizeKey, string> => ({ arm: "", leg: "", waist: "", shoulders: "", chest: "" });

// Сьогодні за годинником браузера. На сервері дати немає: сторінка збирається заздалегідь.
function todayIso() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
const noSubscribe = () => () => {};

/** Порожнє поле — null. Інакше число (кома теж підходить) або NaN. */
function readNumber(text: string): number | null {
  const t = text.trim();
  return t === "" ? null : Number(t.replace(",", "."));
}

export default function AddClientForm({ onAdd }: { onAdd: (client: NewClient) => void }) {
  const today = useSyncExternalStore(noSubscribe, todayIso, () => "");

  const [name, setName] = useState("");
  const [goal, setGoal] = useState<Goal | null>(null);
  const [date, setDate] = useState<string | null>(null); // null — стоїть сьогодні
  const [kg, setKg] = useState("");
  const [sizes, setSizes] = useState(emptySizes);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [notice, setNotice] = useState("");
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);

  const shownDate = date ?? today;

  // Поки людина друкує в полі, його помилку не показуємо.
  const clearError = (key: FieldKey) =>
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (saving.current) return; // другий клік під час збереження нічого не додає
    saving.current = true;
    setBusy(true);

    const found: Partial<Record<FieldKey, string>> = {};
    const cleanName = name.trim();
    if (!cleanName) found.name = MSG.name;
    if (!goal) found.goal = MSG.goal;
    if (shownDate && shownDate > todayIso()) found.date = MSG.future;

    const weight = readNumber(kg);
    if (weight !== null && !(weight > 0)) found.kg = MSG.positive;
    const sizeValues: Partial<Record<SizeKey, number>> = {};
    for (const { key } of SIZES) {
      const v = readNumber(sizes[key]);
      if (v === null) continue;
      if (!(v > 0)) found[key] = MSG.positive;
      else sizeValues[key] = v;
    }

    setErrors(found);
    if (Object.keys(found).length > 0 || !goal) {
      setNotice("");
      release();
      return;
    }

    // Розміри без ваги не зберігаємо: тоді клієнт є, а виміру немає.
    const measure = weight !== null ? { date: shownDate, kg: weight, ...sizeValues } : null;
    onAdd({ name: cleanName, goal, measure });

    setName("");
    setGoal(null);
    setDate(null);
    setKg("");
    setSizes(emptySizes());
    setNotice(measure ? "" : MSG.noWeight);
    release();
  }

  function release() {
    // Кнопка знову працює після того, як екран оновився.
    requestAnimationFrame(() => {
      saving.current = false;
      setBusy(false);
    });
  }

  const errorText = (key: FieldKey) =>
    errors[key] ? (
      <p id={`add-client-${key}-error`} role="alert" className="mt-1 text-sm text-warn">
        {errors[key]}
      </p>
    ) : null;
  const described = (key: FieldKey) => (errors[key] ? `add-client-${key}-error` : undefined);

  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold">Додати клієнта</h2>
      <form noValidate onSubmit={submit} className="mt-3 grid gap-3">
        <label className="block">
          <span>Ім’я</span>
          <input
            id="add-client-name"
            className="mt-1 block w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            value={name}
            aria-invalid={!!errors.name}
            aria-describedby={described("name")}
            onChange={(e) => {
              setName(e.target.value);
              clearError("name");
            }}
          />
          {errorText("name")}
        </label>

        <fieldset aria-describedby={described("goal")}>
          <legend>Ціль</legend>
          <div className="mt-1 flex flex-wrap gap-4">
            {GOALS.map((g) => (
              <label key={g} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="goal"
                  value={g}
                  checked={goal === g}
                  onChange={() => {
                    setGoal(g);
                    clearError("goal");
                  }}
                />
                {goalLabel(g)}
              </label>
            ))}
          </div>
          {errorText("goal")}
        </fieldset>

        <label className="block">
          <span>Дата</span>
          <input
            type="date"
            className="mt-1 block w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            max={today || undefined}
            value={shownDate}
            aria-invalid={!!errors.date}
            aria-describedby={described("date")}
            onChange={(e) => {
              // Стерли дату — знову стоїть сьогодні.
              setDate(e.target.value || null);
              clearError("date");
            }}
          />
          {errorText("date")}
        </label>

        <label className="block">
          <span>Вага, кг</span>
          <input
            inputMode="decimal"
            className="mt-1 block w-full rounded-2xl border border-line bg-white px-3.5 py-3"
            value={kg}
            aria-invalid={!!errors.kg}
            aria-describedby={described("kg")}
            onChange={(e) => {
              setKg(e.target.value);
              clearError("kg");
            }}
          />
          {errorText("kg")}
        </label>

        {SIZES.map(({ key, label }) => (
          <label key={key} className="block">
            <span>{label}, см</span>
            <input
              inputMode="decimal"
              className="mt-1 block w-full rounded-2xl border border-line bg-white px-3.5 py-3"
              value={sizes[key]}
              aria-invalid={!!errors[key]}
              aria-describedby={described(key)}
              onChange={(e) => {
                setSizes((prev) => ({ ...prev, [key]: e.target.value }));
                clearError(key);
              }}
            />
            {errorText(key)}
          </label>
        ))}

        <PrimaryButton type="submit" className="mt-2" disabled={busy}>
          Зберегти
        </PrimaryButton>
        {notice ? <p role="status">{notice}</p> : null}
      </form>
    </section>
  );
}
