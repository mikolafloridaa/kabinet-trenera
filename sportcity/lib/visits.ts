// Вага і розміри: рядки по датах, форма, перевірка, анкета нового клієнта, збереження.

import { MEASURES, type Client, type MeasureKey } from "./types";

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

export type NewClientField = "name" | "date" | "kg" | MeasureKey;
export type NewClientError = "needName" | "needDate" | "futureDate" | "needPositive";
export type NewClientFieldsCheck =
  | Extract<NewClientCheck, { ok: true }>
  | { ok: false; errors: Partial<Record<NewClientField, NewClientError>> };

/**
 * Анкета «Додати клієнта» — одна перевірка для кабінету на «/» і для /clients.
 * Порожнє ім’я — не зберігаємо. Дата з майбутнього — не зберігаємо.
 * Вага і кожен вписаний розмір — більші за нуль.
 * Без ваги клієнт зберігається, а вимір ні (розміри без ваги не пишемо).
 * Повертає всі помилки одразу: кожну під своїм полем.
 */
export function checkNewClientFields(name: string, form: VisitForm, today: string): NewClientFieldsCheck {
  const errors: Partial<Record<NewClientField, NewClientError>> = {};
  const clean = name.trim();
  if (!clean) errors.name = "needName";

  const hasKg = !!form.kg.trim();
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(form.date);
  if (dateOk && form.date > today) errors.date = "futureDate";
  else if (!dateOk && hasKg) errors.date = "needDate";

  const kg = hasKg ? positive(form.kg) : null;
  if (hasKg && kg == null) errors.kg = "needPositive";
  const sizes: Sizes = {};
  for (const key of MEASURES) {
    const text = form.sizes[key];
    if (!text.trim()) continue;
    const n = positive(text);
    if (n == null) errors[key] = "needPositive";
    else sizes[key] = n;
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  if (kg == null) return { ok: true, name: clean, visit: null, droppedSizes: Object.keys(sizes).length > 0 };
  return { ok: true, name: clean, visit: { date: form.date, kg, sizes }, droppedSizes: false };
}

const NEW_CLIENT_FIELDS: NewClientField[] = ["name", "date", "kg", ...MEASURES];

/** Та сама перевірка анкети, але лише перша помилка — для кабінету, де помилка одна. */
export function checkNewClient(name: string, form: VisitForm, today: string): NewClientCheck {
  const check = checkNewClientFields(name, form, today);
  if (check.ok) return check;
  const field = NEW_CLIENT_FIELDS.find((key) => check.errors[key])!;
  return { ok: false, error: check.errors[field]! };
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
