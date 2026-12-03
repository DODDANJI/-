/**
 * The photobooth's archive, kept in this browser only (IndexedDB): every photo taken at
 * the booth, full size for viewing and a small copy for the strip, newest first.
 * For the download QR, a photo is uploaded to tmpfiles.org (a free host that deletes
 * files after about an hour) and the link is remembered with the photo while it lasts.
 */
export type BoothPhoto = { id: number; ts: number; full: string; thumb: string; url?: string; urlAt?: number };

const DB = "vesper-booth";
const STORE = "photos";
const MAX = 200;
const LINK_LIFE = 55 * 60 * 1000;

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
async function savePhoto(p: BoothPhoto) {
  try {
    await run("readwrite", (s) => s.put(p));
  } catch {
    /* the link just won't be remembered */
  }
}

/** A download link for the photo (uploaded on demand, reused while it lasts), or null. */
export async function linkFor(p: BoothPhoto): Promise<string | null> {
  if (p.url && p.urlAt && Date.now() - p.urlAt < LINK_LIFE) return p.url;
  try {
    const blob = await (await fetch(p.full)).blob();
    const form = new FormData();
    form.append("file", blob, `vesper-try-on-${p.id}.jpg`);
    const r = await fetch("https://tmpfiles.org/api/v1/upload", { method: "POST", body: form });
    const j = await r.json();
    const page: string | undefined = j?.data?.url;
    if (!page || !/^https?:\/\/tmpfiles\.org\//.test(page)) return null;
    // The page link shows a preview; the /dl/ link is the file itself.
    const url = page.replace(/^http:/, "https:").replace("tmpfiles.org/", "tmpfiles.org/dl/");
    p.url = url;
    p.urlAt = Date.now();
    if (p.id) await savePhoto(p);
    return url;
  } catch {
    return null;
  }
}

/** Remembers a download link found for a photo before it was stored. */
export async function rememberLink(id: number, url: string, at: number) {
  const p = await getPhoto(id);
  if (p) await savePhoto({ ...p, url, urlAt: at });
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
