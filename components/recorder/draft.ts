"use client";
// #65: черновик записи на телефоне (IndexedDB). Куски MediaRecorder (раз в секунду) сразу кладём сюда — закрыли
// вкладку, ушли со страницы, браузер выгрузил её в фоне — при следующем открытии записи предлагаем прослушать и
// отправить то, что успели (теряется не больше последней секунды). Отправили / «Записать заново» / пропустили
// вопрос — черновик удаляется. Только на этом устройстве, на сервер ничего не уходит. Киоск черновики не ведёт
// (общий планшет — чужая запись не должна всплыть у следующего старейшины). Ц4: планшет центра ведёт — ключ с книгой и вопросом,
// поэтому запись всплывёт только в той же книге.
// #677 D (флаг long_record): длинная запись — несколько файлов-частей; кусок помнит номер своей части, черновик
// возвращает части отдельными файлами (`parts`), как их записал телефон. Запись одним файлом — как раньше.
// Нет IndexedDB (старый приватный режим Safari) или ошибка — молча работаем как раньше, запись это не ломает.

const DB = "ks-recorder";
const META = "meta";
const CHUNKS = "chunks";
const MAX_AGE_MS = 14 * 24 * 3600_000;

export type DraftMeta = Record<string, string | number | boolean | null>;

/** #816: куда уже загружена запись (путь первой части и части) — повтор отправки не грузит её второй раз */
export interface DraftUpload {
  path: string;
  parts?: { path: string; durationSec: number }[];
}

export interface Draft {
  key: string;
  mime: string;
  durationSec: number;
  updatedAt: number;
  meta: DraftMeta;
  /** Запись целиком; у записи частями — первая часть */
  blob: Blob;
  /** #677 D: части длинной записи по порядку (две и больше); у обычной записи поля нет */
  parts?: { blob: Blob; durationSec: number }[];
  /** #816: запись уже в хранилище, но рассказ мог не создаться */
  uploaded?: DraftUpload;
}

interface MetaRow {
  key: string;
  mime: string;
  durationSec: number;
  updatedAt: number;
  meta: DraftMeta;
  /** #677 D: сколько секунд записи было к концу каждой части (по последнему куску части) */
  partEnds?: number[];
  uploaded?: DraftUpload;
}

const round1 = (sec: number) => Math.round(sec * 10) / 10;

/** Куски черновика → части записи: по номеру части, с длительностью каждой. Чистая функция — для теста. */
export function draftParts(rows: readonly { seq: number; data: ArrayBuffer; part?: number }[], mime: string, partEnds: readonly number[] | undefined, totalSec: number) {
  const byPart = new Map<number, ArrayBuffer[]>();
  for (const r of [...rows].sort((a, b) => a.seq - b.seq)) {
    const list = byPart.get(r.part ?? 0) ?? [];
    list.push(r.data);
    byPart.set(r.part ?? 0, list);
  }
  const ids = [...byPart.keys()].sort((a, b) => a - b);
  const last = ids[ids.length - 1];
  return ids
    .map((id) => {
      const end = id === last ? Math.max(totalSec, partEnds?.[id] ?? 0) : (partEnds?.[id] ?? 0);
      const start = id > 0 ? (partEnds?.[id - 1] ?? 0) : 0;
      return { blob: new Blob(byPart.get(id)!, { type: mime }), durationSec: round1(Math.max(0, end - start)) };
    })
    .filter((p) => p.blob.size > 0);
}

let dbp: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbp) return dbp;
  dbp = new Promise<IDBDatabase | null>((resolve) => {
    try {
      if (typeof indexedDB === "undefined") return resolve(null);
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(META)) db.createObjectStore(META, { keyPath: "key" });
        if (!db.objectStoreNames.contains(CHUNKS)) db.createObjectStore(CHUNKS, { keyPath: ["key", "seq"] });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbp;
}

const range = (key: string) => IDBKeyRange.bound([key, 0], [key, Number.MAX_SAFE_INTEGER]);

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Все операции — по очереди: удаление старого черновика не должно обогнать запись первого куска нового.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(op: (db: IDBDatabase) => Promise<T>): Promise<T | null> {
  const next = queue.then(async () => {
    const db = await openDb();
    if (!db) return null;
    try {
      return await op(db);
    } catch (e) {
      console.warn("[recorder] черновик:", e instanceof Error ? e.message : e);
      return null;
    }
  });
  queue = next.catch(() => undefined);
  return next;
}

async function wipe(db: IDBDatabase, key: string) {
  const tx = db.transaction([META, CHUNKS], "readwrite");
  tx.objectStore(META).delete(key);
  tx.objectStore(CHUNKS).delete(range(key));
  await done(tx);
}

/** Удалить черновик (отправлен, «записать заново», вопрос пропущен). */
export function clearDraft(key: string): Promise<void> {
  return enqueue((db) => wipe(db, key)).then(() => undefined);
}

/** Черновик для этого ключа, если есть и не пустой; старше 14 дней — удаляется. */
export function loadDraft(key: string): Promise<Draft | null> {
  return enqueue(async (db) => {
    const tx = db.transaction([META, CHUNKS], "readonly");
    // оба запроса — сразу, в одной транзакции (старый Safari закрывает её между промисами)
    const metaReq = tx.objectStore(META).get(key);
    const rowsReq = tx.objectStore(CHUNKS).getAll(range(key));
    const meta = (await request(metaReq)) as MetaRow | undefined;
    const rows = ((await request(rowsReq)) ?? []) as { seq: number; data: ArrayBuffer; part?: number }[];
    if (!meta || rows.length === 0 || Date.now() - meta.updatedAt > MAX_AGE_MS) {
      if (meta || rows.length) await wipe(db, key);
      return null;
    }
    rows.sort((a, b) => a.seq - b.seq);
    const blob = new Blob(
      rows.map((r) => r.data),
      { type: meta.mime },
    );
    if (blob.size === 0) {
      await wipe(db, key);
      return null;
    }
    const parts = draftParts(rows, meta.mime, meta.partEnds, meta.durationSec);
    return {
      key,
      mime: meta.mime,
      durationSec: meta.durationSec,
      updatedAt: meta.updatedAt,
      meta: meta.meta ?? {},
      blob: parts.length > 1 ? parts[0]!.blob : blob,
      ...(parts.length > 1 ? { parts } : {}),
      ...(meta.uploaded ? { uploaded: meta.uploaded } : {}),
    };
  });
}

/** #816: запись этого черновика загружена. Длительность сверяем: под тем же ключом уже могла начаться другая запись. */
export function markDraftUploaded(key: string, durationSec: number, uploaded: DraftUpload): Promise<void> {
  return enqueue(async (db) => {
    const row = (await request(db.transaction(META, "readonly").objectStore(META).get(key))) as MetaRow | undefined;
    if (!row || Math.abs(row.durationSec - durationSec) > 0.05) return;
    const tx = db.transaction(META, "readwrite");
    tx.objectStore(META).put({ ...row, uploaded });
    await done(tx);
  }).then(() => undefined);
}

/** Новый черновик для записи: старый с тем же ключом стирается, дальше — куски по мере прихода. */
export function startDraft(key: string, mime: string, meta: DraftMeta) {
  let seq = 0;
  const row: MetaRow = { key, mime, durationSec: 0, updatedAt: Date.now(), meta };
  void enqueue(async (db) => {
    await wipe(db, key);
    const tx = db.transaction(META, "readwrite");
    tx.objectStore(META).put(row);
    await done(tx);
  });
  return {
    /** Кусок из ondataavailable; durationSec — сколько записано к этому моменту; part — номер файла-части (#677 D). */
    append(data: Blob, durationSec: number, type?: string, part = 0) {
      if (!data || data.size === 0) return;
      const n = seq++;
      void enqueue(async (db) => {
        const buf = await data.arrayBuffer(); // ArrayBuffer, не Blob: старые Safari хранили Blob в IndexedDB с ошибками
        row.durationSec = Math.max(row.durationSec, Math.round(durationSec * 10) / 10);
        const ends = [...(row.partEnds ?? [])];
        for (let i = ends.length; i < part; i++) ends[i] = ends[i - 1] ?? 0; // пустая часть: конец = концу предыдущей
        ends[part] = Math.max(ends[part] ?? 0, round1(durationSec));
        row.partEnds = ends;
        row.updatedAt = Date.now();
        if (type) row.mime = type;
        const tx = db.transaction([META, CHUNKS], "readwrite");
        tx.objectStore(CHUNKS).put(part > 0 ? { key, seq: n, data: buf, part } : { key, seq: n, data: buf });
        tx.objectStore(META).put({ ...row });
        await done(tx);
      });
    },
    /** Запись остановлена: точная длительность и тип. */
    finish(durationSec: number, type?: string) {
      void enqueue(async (db) => {
        row.durationSec = Math.round(durationSec * 10) / 10;
        row.updatedAt = Date.now();
        if (type) row.mime = type;
        const tx = db.transaction(META, "readwrite");
        tx.objectStore(META).put({ ...row });
        await done(tx);
      });
    },
  };
}

export type DraftWriter = ReturnType<typeof startDraft>;

/** Ц4: есть ли на устройстве черновик с таким началом ключа (планшет центра); просроченные по дороге удаляются. */
export function hasDraft(prefix: string): Promise<boolean> {
  return enqueue(async (db) => {
    const all = (await request(db.transaction(META, "readonly").objectStore(META).getAll())) as MetaRow[];
    const mine = all.filter((m) => m.key.startsWith(prefix));
    const old = mine.filter((m) => Date.now() - m.updatedAt > MAX_AGE_MS);
    for (const m of old) await wipe(db, m.key);
    return mine.some((m) => m.durationSec > 0 && !old.includes(m));
  }).then(Boolean);
}
