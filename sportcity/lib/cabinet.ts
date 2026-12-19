// Обчислення кабінету тренера: чисті функції без стану екрана.
// Беруть дані й повертають результат. Екран лише показує його.

import { copy } from "@/lib/i18n";
import { CATALOG } from "@/lib/catalog";
import { nextClientNum } from "@/lib/clients";
import { parseIso, toIso, weekDates, weekdayIndex } from "@/lib/dates";
import { uid } from "@/lib/ids";
import {
  MEASURES,
  type Client,
  type Exercise,
  type GoalId,
  type GroupPlan,
  type MuscleBlock,
  type MuscleId,
  type WeightEntry,
} from "@/lib/types";
import { saveVisit, type NewClientCheck, type VisitDiff, type VisitRow } from "@/lib/visits";

export type T = ReturnType<typeof copy>;
export type CatalogItem = (typeof CATALOG)[number];

/** В одному блоці м’яза не більше 10 вправ. */
export const MAX_EXERCISES = 10;
/** Значення в списку вправ для «своєї» вправи. */
export const CUSTOM = "__custom";

/* ---------- Дати ---------- */

/** «10.11.2026» — коротко, щоб дата влазила в поле на телефоні. */
export function shortDay(iso: string) {
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

/** Той самий день тижня, але на тиждень раніше чи пізніше. */
export function shiftedDay(days: number, monday: string, trainDate: string) {
  const start = parseIso(monday);
  start.setDate(start.getDate() + days);
  const idx = weekdayIndex(trainDate);
  return weekDates(toIso(start))[idx];
}

/* ---------- Списки ---------- */

/** Переставити рядок на одне місце вгору чи вниз. За межами списку — null. */
export function moveItem<X>(list: X[], i: number, dir: -1 | 1): X[] | null {
  const n = i + dir;
  if (n < 0 || n >= list.length) return null;
  const next = [...list];
  const [item] = next.splice(i, 1);
  next.splice(n, 0, item);
  return next;
}

/* ---------- Клієнти ---------- */

/** Новий клієнт з анкети стає першим у списку. */
export function addNewClient(
  prev: Client[],
  check: Extract<NewClientCheck, { ok: true }>,
  goal: GoalId,
): Client[] {
  const fresh: Client = {
    num: nextClientNum(prev),
    name: check.name,
    goal,
    weights: [],
    measures: [],
    sessions: [],
  };
  const v = check.visit;
  return [v ? saveVisit(fresh, v.date, v.kg, v.sizes) : fresh, ...prev];
}

/* ---------- Тренування ---------- */

/** План дня на дату. Порожній план — день прибирається. */
export function withSession(c: Client, date: string, next: GroupPlan[]): Client {
  const rest = c.sessions.filter((s) => s.date !== date);
  return {
    ...c,
    sessions: next.length ? [...rest, { date, groups: next }] : rest,
  };
}

/** Підсумок дня: скільки вправ відмічено з усіх. */
export function countDone(groups: GroupPlan[]) {
  const rows = groups.flatMap((g) => g.blocks.flatMap((b) => b.exercises));
  return { done: rows.filter((ex) => ex.done).length, total: rows.length };
}

/** Вправи з каталогу для одного м’яза. */
export function exercisesFor(muscle: MuscleId) {
  return CATALOG.filter((x) => x.muscle === muscle);
}

/** Назва вправи для екрана: своя назва або з каталогу. */
export function exerciseName(t: T, ex: Exercise) {
  return ex.name ?? t.exercises[ex.catalogId] ?? t.nameLabel;
}

/** Число більше за нуль або null. */
export function positiveNumber(value: string) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export type ExerciseCheck =
  | { ok: true; exercise: Exercise }
  | { ok: false; error: "maxTen" | "needExercise" | "needSets" | "needReps" };

/** Перевірка нової вправи: не більше 10, назва, підходи і повтори більші за нуль. */
export function checkExercise(
  block: MuscleBlock,
  catalog: CatalogItem[],
  picked: string,
  custom: string,
  sets: string,
  reps: string,
): ExerciseCheck {
  if (block.exercises.length >= MAX_EXERCISES) return { ok: false, error: "maxTen" };
  const isCustom = picked === CUSTOM;
  const item = catalog.find((x) => x.id === picked);
  const name = isCustom ? custom.trim() : "";
  const setCount = Number(sets);
  const repCount = Number(reps);
  if (isCustom ? !name : !item) return { ok: false, error: "needExercise" };
  if (!Number.isFinite(setCount) || setCount <= 0) return { ok: false, error: "needSets" };
  if (!Number.isFinite(repCount) || repCount <= 0) return { ok: false, error: "needReps" };
  return {
    ok: true,
    exercise: {
      id: uid("e"),
      catalogId: isCustom ? uid("v") : item!.id,
      num: isCustom ? 900 + block.exercises.length : item!.num,
      name: isCustom ? name : undefined,
      sets: setCount,
      reps: repCount,
      done: false,
    },
  };
}

/* ---------- Вага і розміри ---------- */

export function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export function signed(n: number) {
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
}

/** «−0.6 кг · Талія −1 см» або «без змін». */
export function diffText(t: T, d: VisitDiff) {
  const parts = [
    d.kg != null && d.kg !== 0 ? `${signed(d.kg)} ${t.kg}` : null,
    ...MEASURES.filter((key) => d.sizes[key] != null && d.sizes[key] !== 0).map(
      (key) => `${t.measures[key]} ${signed(d.sizes[key]!)} ${t.cm}`,
    ),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : t.noChange;
}

/** Рядок історії: «72 кг · Талія 80 см». */
export function visitLine(t: T, row: VisitRow) {
  return [
    row.kg != null ? `${row.kg} ${t.kg}` : `— ${t.kg}`,
    ...MEASURES.filter((key) => row.sizes[key] != null).map(
      (key) => `${t.measures[key]} ${row.sizes[key]} ${t.cm}`,
    ),
  ].join(" · ");
}

/** Дві дати для «Результату». Поки тренер не обрав — від найстаршої до найновішої. */
export function pickResultRange(rows: VisitRow[], fromPick: string | null, toPick: string | null) {
  const dates = rows.map((r) => r.date);
  const fromDate = fromPick && dates.includes(fromPick) ? fromPick : (dates.at(-1) ?? "");
  const toDate = toPick && dates.includes(toPick) ? toPick : (dates[0] ?? "");
  const [early, late] = fromDate <= toDate ? [fromDate, toDate] : [toDate, fromDate];
  return {
    fromDate,
    toDate,
    early,
    late,
    earlyRow: rows.find((r) => r.date === early),
    lateRow: rows.find((r) => r.date === late),
  };
}

/** Вага за датою і різниця з попереднім записом та зі стартом. */
export function weightTrend(weights: WeightEntry[] | undefined) {
  const sorted = [...(weights ?? [])].sort((a, b) => a.date.localeCompare(b.date));
  const deltaPrev = sorted.length >= 2 ? round1(sorted.at(-1)!.kg - sorted.at(-2)!.kg) : null;
  const deltaStart = sorted.length >= 2 ? round1(sorted.at(-1)!.kg - sorted[0].kg) : null;
  return { sorted, deltaPrev, deltaStart };
}

/** «Вага менша на 0.5 кг (з минулого разу)». */
export function weightSay(t: T, d: number, vs: string) {
  return d < 0
    ? `${t.weightDown} ${Math.abs(d)} ${t.kg} (${vs})`
    : d > 0
      ? `${t.weightUp} ${d} ${t.kg} (${vs})`
      : t.weightSame;
}
