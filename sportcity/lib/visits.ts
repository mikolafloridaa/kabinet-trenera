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
