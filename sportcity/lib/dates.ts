// Дати й тижні.

import type { Lang } from "./types";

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
