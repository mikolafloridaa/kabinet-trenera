// Зошит кабінету тренера за docs/DATA_MODEL.md.
// Записи лежать у коді. База даних ще не підключена.
// Типи — рядки таблиць із types/database.ts.

import type { MuscleId } from "@/lib/types";
import type { Tables } from "@/types/database";

export type Trainer = Tables<"trainers">;
export type ClientRow = Tables<"clients">;
export type WeightRow = Tables<"weight_entries">;
export type MeasureRow = Tables<"measure_entries">;
export type SessionRow = Tables<"sessions">;
export type SessionGroupRow = Tables<"session_groups">;
export type MuscleBlockRow = Tables<"muscle_blocks">;
export type ExerciseRow = Tables<"exercises">;

export type { GoalId } from "@/lib/types";

export type BlockPlanRow = MuscleBlockRow & { exercises: ExerciseRow[] };
export type GroupPlanRow = SessionGroupRow & { blocks: BlockPlanRow[] };
export type SessionPlanRow = SessionRow & { groups: GroupPlanRow[] };

// ---------- Тренер ----------

export const trainers: Trainer[] = [{ id: 1, name: "Олег Бондар" }];

// ---------- Клієнти ----------
// num — внутрішній номер, на екран не виводиться.

export const clients: ClientRow[] = [
  { id: 1, num: 1, name: "Анна Коваль", goal: "lose", trainer_id: 1 },
  { id: 2, num: 2, name: "Богдан Мельник", goal: "gain", trainer_id: 1 },
  { id: 3, num: 3, name: "Ірина Шевченко", goal: "keep", trainer_id: 1 },
  { id: 4, num: 4, name: "Тарас Гнатюк", goal: "lose", trainer_id: 1 },
  { id: 5, num: 5, name: "Олена Литвин", goal: "gain", trainer_id: 1 },
  { id: 6, num: 6, name: "Максим Кравець", goal: "keep", trainer_id: 1 },
];

// ---------- Вага ----------
// kg завжди більше нуля. Дати не з майбутнього.
// В Ірини записів ще немає: її перший запис у кабінеті — «старт».

export const weightEntries: WeightRow[] = [
  { id: 1, client_id: 1, date: "2026-11-10", kg: 66.4 },
  { id: 8, client_id: 1, date: "2026-11-17", kg: 65.1 },
  { id: 9, client_id: 1, date: "2026-11-24", kg: 64.2 },
  { id: 2, client_id: 1, date: "2026-12-01", kg: 63.6 },
  { id: 3, client_id: 2, date: "2026-11-28", kg: 78 },
  { id: 5, client_id: 4, date: "2026-11-24", kg: 96.5 },
  { id: 6, client_id: 5, date: "2026-12-05", kg: 52.8 },
  { id: 7, client_id: 6, date: "2026-12-08", kg: 82.1 },
];

// ---------- Розміри, см ----------
// Розміри лише на дату, де є вага. Порожнє поле — null, нуля немає.

export const measureEntries: MeasureRow[] = [
  { id: 7, client_id: 1, date: "2026-11-10", arm: 28, leg: 56, waist: 74, shoulders: 98, chest: 92 },
  { id: 1, client_id: 1, date: "2026-12-01", arm: 27.5, leg: 55, waist: 72, shoulders: 97, chest: 91 },
  { id: 2, client_id: 2, date: "2026-11-28", arm: 34, leg: null, waist: null, shoulders: null, chest: 104 },
  { id: 4, client_id: 4, date: "2026-11-24", arm: 37, leg: 64, waist: 104, shoulders: 121, chest: 112 },
  { id: 5, client_id: 5, date: "2026-12-05", arm: 24.5, leg: null, waist: 63, shoulders: 92, chest: null },
  { id: 6, client_id: 6, date: "2026-12-08", arm: 35, leg: 59, waist: 84, shoulders: 115, chest: 103 },
];

// ---------- Тренування ----------
// У Богдана й Ірини тренувань ще немає: їхній день порожній.

export const sessions: SessionRow[] = [
  { id: 2, client_id: 1, date: "2026-11-25" },
  { id: 1, client_id: 1, date: "2026-11-30" },
  { id: 4, client_id: 4, date: "2026-12-07" },
  { id: 5, client_id: 5, date: "2026-12-09" },
  { id: 6, client_id: 6, date: "2026-12-11" },
];

// Групи м’язів: руки / спина / груди / ноги / плечі / прес.
export const sessionGroups: SessionGroupRow[] = [
  { id: 7, session_id: 2, muscle_group: "прес" },
  { id: 1, session_id: 1, muscle_group: "руки" },
  { id: 2, session_id: 1, muscle_group: "ноги" },
  { id: 4, session_id: 4, muscle_group: "груди" },
  { id: 5, session_id: 5, muscle_group: "плечі" },
  { id: 6, session_id: 6, muscle_group: "прес" },
];

export const muscleBlocks: MuscleBlockRow[] = [
  { id: 8, group_id: 7, muscle: "верх преса" },
  { id: 1, group_id: 1, muscle: "біцепс" },
  { id: 7, group_id: 1, muscle: "трицепс" },
  { id: 2, group_id: 2, muscle: "квадрицепс" },
  { id: 4, group_id: 4, muscle: "грудні" },
  { id: 5, group_id: 5, muscle: "середня дельта" },
  { id: 6, group_id: 6, muscle: "прямий м’яз живота" },
];

// ---------- Вправи ----------
// sets і reps більше нуля. position 1–10. У блоці не більше 10 вправ.

export const exercises: ExerciseRow[] = [
  { id: 10, block_id: 8, position: 1, name: "скручування", sets: 3, reps: 15 },
  { id: 1, block_id: 1, position: 1, name: "згинання з гантелями", sets: 3, reps: 12 },
  { id: 2, block_id: 1, position: 2, name: "молотки", sets: 3, reps: 10 },
  { id: 9, block_id: 7, position: 1, name: "розгинання на трицепс", sets: 3, reps: 12 },
  { id: 3, block_id: 2, position: 1, name: "присідання", sets: 4, reps: 12 },
  { id: 8, block_id: 2, position: 2, name: "випади", sets: 3, reps: 10 },
  { id: 5, block_id: 4, position: 1, name: "жим лежачи", sets: 4, reps: 10 },
  { id: 6, block_id: 5, position: 1, name: "розведення гантелей у сторони", sets: 3, reps: 15 },
  { id: 7, block_id: 6, position: 1, name: "скручування", sets: 3, reps: 20 },
];

// ---------- Кабінет на «/» і список /clients ----------
// Обидва екрани починають з усіх клієнтів і їхніх записів вище.
// Рядок блока має лише слово м’яза, а рядок вправи — лише назву.
// Кабінету ще потрібні код м’яза і малюнок вправи з каталогу.
// Вправа без малюнка в каталозі стає своєю вправою з назвою з рядка.

export const cabinetBlockMuscles: Record<number, MuscleId> = {
  8: "upper_abs",
  1: "biceps",
  7: "triceps",
  2: "quads",
  4: "lower_chest",
  5: "mid_delt",
  6: "upper_abs",
};

export const cabinetExercisePictures: Record<number, string> = {
  10: "v-pres-01",
  1: "v-ruky-01",
  2: "v-ruky-02",
  9: "v-ruky-03",
  3: "v-nohy-01",
  8: "v-nohy-02",
  5: "v-grudy-01",
  7: "v-pres-01",
};

// ---------- Функції для кімнат ----------

const byDate = <T extends { date: string }>(a: T, b: T) => a.date.localeCompare(b.date);

/** Тренер, який заходить у кабінет. */
export function getTrainer(): Trainer {
  return trainers[0];
}

/** Усі клієнти тренера, за іменем. */
export function getClients(trainerId: number = getTrainer().id): ClientRow[] {
  return clients
    .filter((c) => c.trainer_id === trainerId)
    .sort((a, b) => a.name.localeCompare(b.name, "uk"));
}

/** Один клієнт за id, або undefined. */
export function getClient(id: number): ClientRow | undefined {
  return clients.find((c) => c.id === id);
}

/** Записи ваги клієнта, від старих до нових. */
export function getWeights(clientId: number): WeightRow[] {
  return weightEntries.filter((w) => w.client_id === clientId).sort(byDate);
}

/** Остання вага клієнта, або undefined. */
export function getLatestWeight(clientId: number): WeightRow | undefined {
  return getWeights(clientId).at(-1);
}

/** Записи розмірів клієнта, від старих до нових. */
export function getMeasures(clientId: number): MeasureRow[] {
  return measureEntries.filter((m) => m.client_id === clientId).sort(byDate);
}

/** Тренування клієнта без вмісту, від старих до нових. */
export function getSessions(clientId: number): SessionRow[] {
  return sessions.filter((s) => s.client_id === clientId).sort(byDate);
}

/** Повний план одного тренування: групи → блоки → вправи за порядком. */
export function getSessionPlan(sessionId: number): SessionPlanRow | undefined {
  const session = sessions.find((s) => s.id === sessionId);
  if (!session) return undefined;

  const groups = sessionGroups
    .filter((g) => g.session_id === session.id)
    .map((g) => ({
      ...g,
      blocks: muscleBlocks
        .filter((b) => b.group_id === g.id)
        .map((b) => ({
          ...b,
          exercises: exercises
            .filter((e) => e.block_id === b.id)
            .sort((x, y) => x.position - y.position),
        })),
    }));

  return { ...session, groups };
}

/** План клієнта на дату, або undefined, якщо цього дня тренування немає. */
export function getSessionPlanByDate(clientId: number, date: string): SessionPlanRow | undefined {
  const session = sessions.find((s) => s.client_id === clientId && s.date === date);
  return session ? getSessionPlan(session.id) : undefined;
}

// ---------- Слова викладача в адресі ----------
// ?simulate=slow   — сірі смужки 2 секунди, потім звичайні дані.
// ?simulate=empty  — порожній вигляд.
// ?simulate=error  — збій і кнопка «Спробувати ще раз».
// Працює лише під час npm run dev. У зібраному сайті ці слова нічого не змінюють.

export type ScreenState = "empty" | "error" | "success";

const SLOW_MS = 2000;

/** Читає слово simulate з адреси. Для slow чекає 2 секунди і віддає звичайні дані. */
export async function applySimulate(value: string | string[] | undefined): Promise<ScreenState> {
  if (process.env.NODE_ENV !== "development") return "success";
  if (value === "slow") {
    await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
    return "success";
  }
  return value === "empty" || value === "error" ? value : "success";
}
