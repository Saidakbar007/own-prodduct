/** Записи голоса. Лежат в IndexedDB этого телефона, в копию данных не входят и никуда не уходят. */
export type VoiceTool = 'minute' | 'interview';
export interface Clip { id: number; tool: VoiceTool; at: number; title: string; secs: number; blob: Blob }
export const MAX_SECS = 120;
const LAST = 5;
const DB = 'newlife-voice', STORE = 'clips';

/** Что оставить: первую и пять последних, чтобы было с чем сравнить. */
export const toDrop = <T extends { at: number }>(list: T[]): T[] => { const x = [...list].sort((a, b) => a.at - b.at); return x.slice(1, Math.max(1, x.length - LAST)); };

const wait = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function store(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const open = indexedDB.open(DB, 1);
  open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
  const db = await wait(open);
  const tx = db.transaction(STORE, mode);
  tx.oncomplete = () => db.close();
  return tx.objectStore(STORE);
}
export async function clips(tool: VoiceTool): Promise<Clip[]> {
  try { return ((await wait((await store('readonly')).getAll())) as Clip[]).filter((c) => c.tool === tool).sort((a, b) => a.at - b.at); } catch { return []; }
}
export const dropClip = async (id: number) => { await wait((await store('readwrite')).delete(id)); };
export async function saveClip(c: Omit<Clip, 'id'>): Promise<void> {
  await wait((await store('readwrite')).add(c));
  for (const x of toDrop(await clips(c.tool))) await dropClip(x.id);
}
export async function dropVoice(): Promise<void> { try { await wait((await store('readwrite')).clear()); } catch { /* записей и не было */ } }

/** Запись идёт до stop или до двух минут. Отказали в микрофоне: ошибка уходит наверх, тренажёр работает без неё. */
export async function record(): Promise<{ stop: () => Promise<Blob>; cancel: () => void }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const parts: Blob[] = [];
  const off = () => stream.getTracks().forEach((t) => t.stop());
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise<Blob>((ok) => { rec.onstop = () => { off(); ok(new Blob(parts, { type: rec.mimeType })); }; });
  rec.start(1000);
  const end = () => { if (rec.state !== 'inactive') rec.stop(); };
  const t = setTimeout(end, MAX_SECS * 1000);
  return { stop: () => { clearTimeout(t); end(); return done; }, cancel: () => { clearTimeout(t); end(); } };
}
