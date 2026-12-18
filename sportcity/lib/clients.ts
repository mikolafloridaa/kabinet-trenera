// Клієнти: номер нового, стара форма запису, останні числа, стартові клієнти.

import type { Client, MeasureKey } from "./types";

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

export function seedClients(): Client[] {
  return [
    {
      num: 1,
      name: "Анна Коваль",
      goal: "lose",
      weights: [
        { date: "2026-11-10", kg: 66.4 },
        { date: "2026-11-17", kg: 65.1 },
        { date: "2026-11-24", kg: 64.2 },
        { date: "2026-12-01", kg: 63.6 },
      ],
      measures: [
        { date: "2026-11-10", arm: 28, leg: 56, waist: 74, shoulders: 98, chest: 92 },
        { date: "2026-12-01", arm: 27.5, leg: 55, waist: 72, shoulders: 97, chest: 91 },
      ],
      sessions: [
        {
          date: "2026-11-25",
          groups: [
            {
              id: "g-old",
              group: "прес",
              blocks: [
                {
                  id: "b-old",
                  muscle: "upper_abs",
                  exercises: [{ id: "e-old", catalogId: "v-pres-01", num: 201, sets: 3, reps: 15, done: false }],
                },
              ],
            },
          ],
        },
        {
          date: "2026-11-30",
          groups: [
            {
              id: "g-arms",
              group: "руки",
              blocks: [
                {
                  id: "b-bi",
                  muscle: "biceps",
                  exercises: [
                    { id: "e1", catalogId: "v-ruky-01", num: 101, sets: 3, reps: 12, done: false },
                    { id: "e2", catalogId: "v-ruky-02", num: 102, sets: 3, reps: 10, done: false },
                  ],
                },
                {
                  id: "b-tri",
                  muscle: "triceps",
                  exercises: [{ id: "e-tri", catalogId: "v-ruky-03", num: 111, sets: 3, reps: 12, done: false }],
                },
              ],
            },
            {
              id: "g-legs",
              group: "ноги",
              blocks: [
                {
                  id: "b-q",
                  muscle: "quads",
                  exercises: [
                    { id: "e3", catalogId: "v-nohy-01", num: 121, sets: 4, reps: 12, done: false },
                    { id: "e4", catalogId: "v-nohy-02", num: 122, sets: 3, reps: 10, done: false },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      num: 2,
      name: "Богдан Мельник",
      goal: "gain",
      weights: [{ date: "2026-11-28", kg: 78 }],
      measures: [{ date: "2026-11-28", arm: 34, chest: 104 }],
      sessions: [],
    },
    {
      num: 3,
      name: "Ірина Шевченко",
      goal: "keep",
      weights: [],
      measures: [],
      sessions: [],
    },
  ];
}
