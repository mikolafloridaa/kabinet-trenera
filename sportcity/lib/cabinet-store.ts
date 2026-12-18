// Записи кабінету в пам’яті браузера (localStorage). Бази даних тут немає.

import { normalizeClient, seedClients } from "@/lib/clients";
import { LANG_KEY, STORAGE_KEY } from "@/lib/storageKeys";
import { LANGS, type Client, type Lang } from "@/lib/types";

export const SERVER_CLIENTS = seedClients();

export function listenBrowser(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

let langRaw: string | null | undefined;
let langCache: Lang = "uk";

export function readLang(): Lang {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === langRaw) return langCache;
    langRaw = raw;
    langCache = raw && LANGS.includes(raw as Lang) ? (raw as Lang) : "uk";
    return langCache;
  } catch {
    return langCache;
  }
}

let clientRaw: string | null | undefined;
let clientCache: Client[] = SERVER_CLIENTS;

export function readClients(): Client[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === clientRaw) return clientCache;
    clientRaw = raw;
    if (!raw) {
      clientCache = SERVER_CLIENTS;
      return clientCache;
    }
    const parsed = JSON.parse(raw) as Client[];
    clientCache =
      Array.isArray(parsed) && parsed.length ? parsed.map(normalizeClient) : SERVER_CLIENTS;
    return clientCache;
  } catch {
    return clientCache;
  }
}

export function writeCabinet(lang: Lang, clients: Client[]) {
  try {
    localStorage.setItem(LANG_KEY, lang);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  } catch {
    /* демо */
  }
}
