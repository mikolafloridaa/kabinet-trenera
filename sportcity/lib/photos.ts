// Фото тіла клієнта. Лежить лише в цьому браузері (IndexedDB), не в Supabase.
// Ключ — номер клієнта і дата: на одну дату одне фото, нове замінює старе.

const DB_NAME = "trener-photos";
const STORE = "body";
const MAX_SIDE = 1000;

type PhotoRow = { key: string; num: number; date: string; blob: Blob };

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore(STORE, { keyPath: "key" });
      store.createIndex("num", "num");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

const keyOf = (num: number, date: string) => `${num}|${date}`;

/** Записати фото на дату. Старе фото цієї дати зникає. */
export function putBodyPhoto(num: number, date: string, blob: Blob) {
  const row: PhotoRow = { key: keyOf(num, date), num, date, blob };
  return run("readwrite", (s) => s.put(row));
}

/** Усі фото клієнта: дата → картинка. */
export async function bodyPhotos(num: number): Promise<Map<string, Blob>> {
  const rows = await run<PhotoRow[]>("readonly", (s) => s.index("num").getAll(num));
  return new Map(rows.map((r) => [r.date, r.blob]));
}

/** Прибрати всі фото клієнта, коли клієнта видалили. */
export async function deleteBodyPhotos(num: number) {
  const keys = await run<IDBValidKey[]>("readonly", (s) => s.index("num").getAllKeys(num));
  for (const key of keys) await run("readwrite", (s) => s.delete(key));
}

/** Зменшити фото до 1000 пікселів по довшій стороні, щоб браузер не переповнився. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("photo"))), "image/jpeg", 0.85),
  );
}
