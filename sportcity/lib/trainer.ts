export const STORAGE_KEY = "trener-kabinet-v8";
export const LANG_KEY = "trener-lang-v1";

export const LANGS = ["uk", "hu", "sk", "ro", "en", "de", "es"] as const;
export type Lang = (typeof LANGS)[number];

export const GROUPS = ["руки", "спина", "груди", "ноги", "плечі", "прес", "тренажери"] as const;
export type MuscleGroup = (typeof GROUPS)[number];

export const GOAL_IDS = ["lose", "gain", "keep"] as const;
export type GoalId = (typeof GOAL_IDS)[number];

export const MEASURES = ["arm", "leg", "waist", "shoulders", "chest"] as const;
export type MeasureKey = (typeof MEASURES)[number];

export type MuscleId =
  | "biceps"
  | "triceps"
  | "quads"
  | "hams"
  | "calves"
  | "upper_back"
  | "lower_back"
  | "upper_chest"
  | "lower_chest"
  | "front_delt"
  | "mid_delt"
  | "rear_delt"
  | "upper_abs"
  | "lower_abs"
  | "obliques"
  | "cardio";

export const MUSCLES_OF: Record<MuscleGroup, MuscleId[]> = {
  руки: ["biceps", "triceps"],
  ноги: ["quads", "hams", "calves"],
  спина: ["upper_back", "lower_back"],
  груди: ["upper_chest", "lower_chest"],
  плечі: ["front_delt", "mid_delt", "rear_delt"],
  прес: ["upper_abs", "lower_abs", "obliques"],
  тренажери: ["cardio"],
};

export type WeightEntry = { date: string; kg: number };
export type MeasureEntry = { date: string } & Partial<Record<MeasureKey, number>>;

export type Exercise = {
  id: string;
  catalogId: string;
  num: number;
  name?: string;
  sets: number;
  reps: number;
  done: boolean;
};

export type MuscleBlock = {
  id: string;
  muscle: MuscleId;
  exercises: Exercise[];
};

export type GroupPlan = {
  id: string;
  group: MuscleGroup;
  blocks: MuscleBlock[];
};

export type Session = {
  date: string;
  groups: GroupPlan[];
};

export type Client = {
  num: number;
  name: string;
  goal: GoalId;
  weights: WeightEntry[];
  measures: MeasureEntry[];
  sessions: Session[];
};

export const CATALOG: { id: string; muscle: MuscleId; num: number }[] = [
  { id: "v-ruky-01", muscle: "biceps", num: 101 },
  { id: "v-ruky-02", muscle: "biceps", num: 102 },
  { id: "v-bicep-03", muscle: "biceps", num: 103 },
  { id: "v-ruky-05", muscle: "biceps", num: 104 },
  { id: "v-bicep-05", muscle: "biceps", num: 105 },
  { id: "v-ruky-03", muscle: "triceps", num: 111 },
  { id: "v-ruky-04", muscle: "triceps", num: 112 },
  { id: "v-tri-03", muscle: "triceps", num: 113 },
  { id: "v-tri-04", muscle: "triceps", num: 114 },
  { id: "v-tri-05", muscle: "triceps", num: 115 },
  { id: "v-nohy-01", muscle: "quads", num: 121 },
  { id: "v-nohy-02", muscle: "quads", num: 122 },
  { id: "v-nohy-03", muscle: "quads", num: 123 },
  { id: "v-leg-04", muscle: "quads", num: 124 },
  { id: "v-leg-05", muscle: "quads", num: 125 },
  { id: "v-leg-06", muscle: "quads", num: 126 },
  { id: "v-leg-07", muscle: "quads", num: 127 },
  { id: "v-ham-01", muscle: "hams", num: 131 },
  { id: "v-ham-02", muscle: "hams", num: 132 },
  { id: "v-nohy-04", muscle: "calves", num: 141 },
  { id: "v-calf-02", muscle: "calves", num: 142 },
  { id: "v-calf-03", muscle: "calves", num: 143 },
  { id: "v-calf-04", muscle: "calves", num: 144 },
  { id: "v-cardio-01", muscle: "cardio", num: 151 },
  { id: "v-cardio-02", muscle: "cardio", num: 152 },
  { id: "v-cardio-03", muscle: "cardio", num: 153 },
  { id: "v-cardio-04", muscle: "cardio", num: 154 },
  { id: "v-cardio-05", muscle: "cardio", num: 155 },
  { id: "v-spyna-01", muscle: "upper_back", num: 161 },
  { id: "v-spyna-04", muscle: "upper_back", num: 162 },
  { id: "v-spyna-02", muscle: "upper_back", num: 163 },
  { id: "v-spyna-03", muscle: "lower_back", num: 164 },
  { id: "v-grudy-04", muscle: "upper_chest", num: 171 },
  { id: "v-grudy-02", muscle: "upper_chest", num: 172 },
  { id: "v-chest-03", muscle: "upper_chest", num: 173 },
  { id: "v-grudy-01", muscle: "lower_chest", num: 181 },
  { id: "v-grudy-03", muscle: "lower_chest", num: 182 },
  { id: "v-plechi-01", muscle: "front_delt", num: 191 },
  { id: "v-plechi-02", muscle: "mid_delt", num: 192 },
  { id: "v-plechi-03", muscle: "rear_delt", num: 193 },
  { id: "v-pres-01", muscle: "upper_abs", num: 201 },
  { id: "v-pres-02", muscle: "lower_abs", num: 202 },
  { id: "v-ob-01", muscle: "obliques", num: 203 },
];

// Малюнок руху з public/exercises. Своя вправа (її немає в CATALOG) малюнка не має.
export function exercisePhoto(catalogId: string): string | null {
  return CATALOG.some((x) => x.id === catalogId) ? `/exercises/${catalogId}.svg` : null;
}

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 6)}`;
}

export function padNum(n: number) {
  return String(n).padStart(3, "0");
}

export function nextClientNum(clients: Client[]) {
  return (clients.reduce((max, c) => Math.max(max, c.num), 0) || 0) + 1;
}

export function toIso(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function weekdayIndex(iso: string) {
  const day = parseIso(iso).getDay();
  return day === 0 ? 6 : day - 1;
}

export function mondayOf(iso: string) {
  const date = parseIso(iso);
  date.setDate(date.getDate() - weekdayIndex(iso));
  return toIso(date);
}

export function weekDates(mondayIso: string) {
  const start = parseIso(mondayIso);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return toIso(d);
  });
}

export function sessionOf(client: Client, date: string): Session {
  const sessions = client.sessions ?? [];
  return sessions.find((item) => item.date === date) ?? { date, groups: [] };
}

export function latestSessionDate(client: Client) {
  const dates = (client.sessions ?? []).map((item) => item.date).filter(Boolean).sort();
  return dates.at(-1) ?? null;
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

// ---- Вага і розміри: один рядок на одну дату ----

export type Sizes = Partial<Record<MeasureKey, number>>;
export type VisitRow = { date: string; kg: number | null; sizes: Sizes };
export type VisitForm = { date: string; kg: string; sizes: Record<MeasureKey, string> };
export type VisitError = "needDate" | "futureDate" | "needWeight" | "needWeightSizes" | "needPositive";
export type VisitCheck =
  | { ok: true; date: string; kg: number; sizes: Sizes }
  | { ok: false; error: VisitError };

/** Усі записи ваги і розмірів, зібрані по датах. Новіші зверху. */
export function visitRows(client: Client): VisitRow[] {
  const byDate = new Map<string, VisitRow>();
  const rowOf = (date: string) => {
    let row = byDate.get(date);
    if (!row) {
      row = { date, kg: null, sizes: {} };
      byDate.set(date, row);
    }
    return row;
  };
  for (const w of client.weights ?? []) rowOf(w.date).kg = w.kg;
  for (const m of client.measures ?? []) {
    const row = rowOf(m.date);
    for (const key of MEASURES) if (m[key] != null) row.sizes[key] = m[key];
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/** Поля форми для дати: числа цього дня або порожньо. */
export function visitForm(client: Client, date: string): VisitForm {
  const row = visitRows(client).find((r) => r.date === date);
  const sizes = Object.fromEntries(
    MEASURES.map((key) => [key, row?.sizes[key] != null ? String(row.sizes[key]) : ""]),
  ) as Record<MeasureKey, string>;
  return { date, kg: row?.kg != null ? String(row.kg) : "", sizes };
}

/**
 * Нова дата у формі. Є запис на цю дату — відкриваємо його числа.
 * Немає — лишаємо те, що тренер уже вписав, міняємо лише дату.
 */
export function changeVisitDate(client: Client, form: VisitForm, date: string): VisitForm {
  const has = visitRows(client).some((r) => r.date === date);
  return has ? visitForm(client, date) : { ...form, date };
}

export type VisitDiff = { kg: number | null; sizes: Sizes };

function diff(a: number | null | undefined, b: number | null | undefined) {
  return a != null && b != null ? Math.round((b - a) * 10) / 10 : null;
}

/** Різниця «до» мінус «від». Розмір лише якщо він є на обидві дати. */
export function visitDiff(from: VisitRow, to: VisitRow): VisitDiff {
  const sizes: Sizes = {};
  for (const key of MEASURES) {
    const d = diff(from.sizes[key], to.sizes[key]);
    if (d != null) sizes[key] = d;
  }
  return { kg: diff(from.kg, to.kg), sizes };
}

function positive(text: string) {
  const n = Number(text.trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Перевірка форми. Порожня або майбутня дата, порожня вага, нуль — не зберігаємо. */
export function parseVisit(form: VisitForm, today: string): VisitCheck {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return { ok: false, error: "needDate" };
  if (form.date > today) return { ok: false, error: "futureDate" };
  if (!form.kg.trim()) {
    const anySize = MEASURES.some((key) => form.sizes[key].trim());
    return { ok: false, error: anySize ? "needWeightSizes" : "needWeight" };
  }
  const kg = positive(form.kg);
  if (kg == null) return { ok: false, error: "needPositive" };
  const sizes: Sizes = {};
  for (const key of MEASURES) {
    const text = form.sizes[key];
    if (!text.trim()) continue;
    const n = positive(text);
    if (n == null) return { ok: false, error: "needPositive" };
    sizes[key] = n;
  }
  return { ok: true, date: form.date, kg, sizes };
}

/** Порожні поля виміру на дату — для анкети нового клієнта. */
export function emptyVisitForm(date: string): VisitForm {
  const sizes = Object.fromEntries(MEASURES.map((key) => [key, ""])) as Record<MeasureKey, string>;
  return { date, kg: "", sizes };
}

export type NewClientCheck =
  | { ok: true; name: string; visit: { date: string; kg: number; sizes: Sizes } | null; droppedSizes: boolean }
  | { ok: false; error: "needName" | VisitError };

/**
 * Анкета «Додати клієнта». Порожнє ім’я — не зберігаємо.
 * Без ваги клієнт зберігається, а вимір ні (розміри без ваги не пишемо).
 * Вага є — вимір перевіряємо, як у «Вага і розміри»: нуль і майбутня дата не проходять.
 */
export function checkNewClient(name: string, form: VisitForm, today: string): NewClientCheck {
  const clean = name.trim();
  if (!clean) return { ok: false, error: "needName" };
  if (!form.kg.trim()) {
    const droppedSizes = MEASURES.some((key) => form.sizes[key].trim());
    return { ok: true, name: clean, visit: null, droppedSizes };
  }
  const visit = parseVisit(form, today);
  if (!visit.ok) return { ok: false, error: visit.error };
  return { ok: true, name: clean, visit: { date: visit.date, kg: visit.kg, sizes: visit.sizes }, droppedSizes: false };
}

/** Записати рядок дати. Нове число замінює старе, очищений розмір зникає. */
export function saveVisit(client: Client, date: string, kg: number, sizes: Sizes): Client {
  const weights = [...client.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  const rest = client.measures.filter((m) => m.date !== date);
  const measures = Object.keys(sizes).length
    ? [...rest, { date, ...sizes }].sort((a, b) => a.date.localeCompare(b.date))
    : rest;
  return { ...client, weights, measures };
}

const DATE_LOCALE: Record<Lang, string> = {
  uk: "uk-UA",
  hu: "hu-HU",
  sk: "sk-SK",
  ro: "ro-RO",
  en: "en-GB",
  de: "de-DE",
  es: "es-ES",
};

/** Дата словами, наприклад «28 листопада 2026 р.». */
export function formatDay(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseIso(iso));
}

export function sessionLoad(session: Session) {
  return session.groups.reduce(
    (sum, g) =>
      sum +
      g.blocks.reduce(
        (bSum, b) => bSum + b.exercises.reduce((eSum, e) => eSum + e.reps, 0),
        0,
      ),
    0,
  );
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
