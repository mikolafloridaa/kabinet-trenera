// Клієнти: номер нового, стара форма запису, останні числа, стартові клієнти.

import { CATALOG } from "./catalog";
import {
  cabinetBlockMuscles,
  cabinetExercisePictures,
  clients,
  getMeasures,
  getSessionPlan,
  getSessions,
  getWeights,
  type SessionPlanRow,
} from "./data";
import { MEASURES, type Client, type GoalId, type MeasureKey, type MuscleGroup, type Session } from "./types";

export function nextClientNum(clients: Client[]) {
  return (clients.reduce((max, c) => Math.max(max, c.num), 0) || 0) + 1;
}

export function normalizeClient(raw: Client): Client {
  return {
    ...raw,
    weights: raw.weights ?? [],
    measures: raw.measures ?? [],
    sessions: (raw.sessions ?? []).map((session) => ({
      ...session,
      groups: (session.groups ?? []).map((group) => ({
        ...group,
        blocks: (group.blocks ?? []).map((block) => ({
          ...block,
          exercises: (block.exercises ?? []).map((exercise) => ({
            ...exercise,
            sets: exercise.sets > 0 ? exercise.sets : 3,
            reps: exercise.reps > 0 ? exercise.reps : 10,
            done: exercise.done === true,
          })),
        })),
      })),
    })),
  };
}

export function latestWeight(client: Client) {
  if (!client.weights.length) return null;
  return [...client.weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1) ?? null;
}

export function latestMeasure(client: Client, key: MeasureKey) {
  const rows = [...client.measures]
    .filter((row) => row[key] != null)
    .sort((a, b) => a.date.localeCompare(b.date));
  return rows.at(-1) ?? null;
}

/** Стартові клієнти кабінету і списку /clients. Записи — з lib/data.ts, своєї копії тут немає. */
export function seedClients(): Client[] {
  return clients.map((c) => ({
    num: c.num,
    name: c.name,
    goal: c.goal as GoalId,
    weights: getWeights(c.id).map((w) => ({ date: w.date, kg: w.kg })),
    measures: getMeasures(c.id).map((m) => {
      const sizes = MEASURES.filter((key) => m[key] != null).map((key) => [key, m[key]]);
      return { date: m.date, ...Object.fromEntries(sizes) };
    }),
    sessions: getSessions(c.id).map((row) => cabinetSession(getSessionPlan(row.id)!)),
  }));
}

/** План тренування з рядків таблиць у форму кабінету. */
function cabinetSession(plan: SessionPlanRow): Session {
  return {
    date: plan.date,
    groups: plan.groups.map((g) => ({
      id: `g-${g.id}`,
      group: g.muscle_group as MuscleGroup,
      blocks: g.blocks.map((b) => ({
        id: `b-${b.id}`,
        muscle: cabinetBlockMuscles[b.id],
        exercises: b.exercises.map((e) => {
          const catalogId = cabinetExercisePictures[e.id];
          // Немає малюнка — своя вправа: назва з рядка, як у кабінеті.
          if (!catalogId) {
            return {
              id: `e-${e.id}`,
              catalogId: `v-own-${e.id}`,
              num: 900 + e.position - 1,
              name: e.name,
              sets: e.sets,
              reps: e.reps,
              done: false,
            };
          }
          return {
            id: `e-${e.id}`,
            catalogId,
            num: CATALOG.find((x) => x.id === catalogId)!.num,
            sets: e.sets,
            reps: e.reps,
            done: false,
          };
        }),
      })),
    })),
  };
}
