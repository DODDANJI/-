/**
 * The photobooth's archive, kept in this browser only (IndexedDB): every photo taken at
 * the booth, full size for viewing and a small copy for the strip, newest first.
 * Nothing is uploaded anywhere.
 */
export type BoothPhoto = { id: number; ts: number; full: string; thumb: string };

const DB = "vesper-booth";
const STORE = "photos";
const MAX = 200;

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((res, rej) => {
        const req = fn(db.transaction(STORE, mode).objectStore(STORE));
        req.onsuccess = () => res(req.result);
        req.onerror = () => rej(req.error);
      }),
  );
}

export async function listPhotos(): Promise<BoothPhoto[]> {
  try {
    const all = await run<BoothPhoto[]>("readonly", (s) => s.getAll());
    return all.sort((a, b) => b.ts - a.ts);
  } catch {
    return [];
  }
}
export async function getPhoto(id: number): Promise<BoothPhoto | undefined> {
  try {
    return await run<BoothPhoto | undefined>("readonly", (s) => s.get(id));
  } catch {
    return undefined;
  }
}
export async function addPhoto(full: string, thumb: string): Promise<number | undefined> {
  try {
    const id = (await run<IDBValidKey>("readwrite", (s) => s.add({ ts: Date.now(), full, thumb }))) as number;
    const all = await listPhotos();
    for (const old of all.slice(MAX)) await run("readwrite", (s) => s.delete(old.id));
    return id;
  } catch {
    return undefined;
  }
}
/** Photos the strip held before the archive moved to IndexedDB (small copies only). */
export async function migrateOld(key: string) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    const list: string[] = JSON.parse(raw);
    for (const t of list.reverse()) if (typeof t === "string" && t.startsWith("data:image/")) await addPhoto(t, t);
    localStorage.removeItem(key);
  } catch {
    /* nothing to move */
  }
}
