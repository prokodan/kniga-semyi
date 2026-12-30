// Р-Ф2: еженедельная зашифрованная копия — что и куда кладём (docs/BACKUP.md). Чистая логика над портом ObjectStore и двумя
// потоками дампа: без окружения, без сети, без закрытого ключа. Запуск — scripts/backup-copy.ts.
//
// Раскладка копии (один бакет):
//   index/<прогон>.json      открытый список: номера и размеры объектов, без путей и имён. Пишется ПОСЛЕДНИМ: нет списка — нет копии
//   db/<прогон>.bin          дамп базы                                       (запечатан)
//   keys/<прогон>.bin        дамп схемы keystore — только у последней копии  (запечатан)
//   manifests/<прогон>.bin   какой номер — какой файл                        (запечатан)
//   files/<xx>/<номер>       файлы; общие для всех прогонов, поэтому заливаются только новые (запечатаны)
//
// Номер файла = HMAC(секрет имён, пара ключей ‖ бакет ‖ путь ‖ размер ‖ время изменения): по нему не узнать ни путь, ни семью;
// изменился файл — изменился номер; сменили пару ключей — файлы зальются заново под новый ключ.
//
// Срок: прогон живёт KEEP_DAYS, файл — пока на него ссылается хоть один живой прогон. Удалённая в проде семья исчезает из копии
// вместе с последним прогоном, где она была.
import { createHash, createHmac, type KeyObject } from "node:crypto";
import { sealId } from "../db/keys/sealed";
import { bytesStream } from "../db/storage/crypto";
import { listTree, readBytes, type ObjectStore } from "../db/storage/types";
import { BackupError, seal, type Meta } from "./seal";

const DAY = 24 * 60 * 60 * 1000;
/** Чуть меньше 28 дней: прогон раз в неделю убирает копию четырёхнедельной давности, даже если начался на час раньше. */
export const KEEP_DAYS = 27.5;
/** Файлов или базы стало меньше этой доли от самой большой живой копии — похоже на беду в проде: старое не удаляем. */
export const SHRINK = 0.5;
const LIST_DEPTH = 32;
const PARALLEL = 4;

/** Бакеты с файлами семей и озвучкой — все, что есть в проекте (сверяет lib/backup/backup.test.ts). */
export const BACKUP_BUCKETS = ["audio", "photos", "books", "illustrations", "voice", "voice-public"] as const;

/** Что копии нужно от места хранения: S3 (lib/db/storage/s3.ts) или папка на компьютере (./folder.ts). */
export type CopyStore = Pick<ObjectStore, "put" | "putStream" | "get" | "head" | "delete" | "list">;
/** Обход копии: listTree зовёт только `list`. */
const tree = (store: CopyStore, bucket: string, folder: string, depth: number) => listTree(store as ObjectStore, bucket, folder, depth);

export interface IndexObject {
  name: string;
  size: number;
}

export interface RunIndex {
  v: 1;
  run: string;
  at: string;
  /** Отпечаток открытого ключа: каким закрытым ключом открывать. */
  seal: string;
  /** Последняя миграция базы — до неё доводят пустую базу перед восстановлением. */
  migration: string | null;
  db: IndexObject;
  keys: IndexObject;
  manifest: IndexObject;
  files: [id: string, size: number][];
}

export interface Manifest {
  migrations: string[];
  files: { id: string; bucket: string; path: string }[];
}

export interface Dumps {
  migrations(): Promise<string[]>;
  /** Дамп базы без keystore. Сбой pg_dump обязан оборвать поток ошибкой. */
  main(): ReadableStream<Uint8Array>;
  keystore(): ReadableStream<Uint8Array>;
}

export interface CopyOptions {
  source: ObjectStore;
  target: CopyStore;
  /** Бакет копии. */
  bucket: string;
  pub: KeyObject;
  /** Секрет имён (не ключ шифрования): потеря = файлы один раз зальются заново. */
  nameKey: Uint8Array;
  dumps: Dumps;
  now: Date;
  /** Больше этого за прогон из прода не читаем (бесплатный исходящий трафик Supabase — 5 ГБ в месяц). */
  maxNewBytes: number;
  /** Файлов стало резко меньше, и это правильно: разрешить обычную уборку. */
  allowShrink?: boolean;
  /** Сколько дней жить прежним копиям; 0 — хранится одна, новая заменяет прежнюю (копия на компьютере). */
  keepDays?: number;
}

export interface CopyResult {
  run: string;
  files: number;
  newFiles: number;
  newBytes: number;
  /** Файл был в списке, но исчез до чтения (семья удалила). */
  gone: number;
  dbBytes: number;
  runsKept: number;
  removed: number;
  /** Уборка не делалась: копия резко меньше прежней. */
  shrunk: boolean;
}

export const fileObject = (id: string) => `files/${id.slice(0, 2)}/${id}`;
const indexName = (run: string) => `index/${run}.json`;
const runName = (d: Date) => d.toISOString().replace(/\.\d+Z$/, "Z").replace(/:/g, "-");

/** Списки живых копий, новые первыми. Непонятный список — ошибка, а не «копии нет»: иначе уборка снесла бы её файлы. */
export async function readIndexes(target: CopyStore, bucket: string): Promise<RunIndex[]> {
  const out: RunIndex[] = [];
  for (const e of await tree(target, bucket, "index", 0)) {
    const obj = await target.get(bucket, e.path);
    try {
      const x = JSON.parse(Buffer.from(await readBytes(obj!)).toString("utf8")) as RunIndex;
      if (x.v !== 1 || !Array.isArray(x.files) || Number.isNaN(Date.parse(x.at))) throw new Error();
      out.push(x);
    } catch {
      throw new BackupError("список одной из копий не читается — остановились, ничего не удалено");
    }
  }
  return out.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
}

export async function pool<T>(items: readonly T[], work: (item: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(PARALLEL, items.length) }, async () => {
      while (i < items.length) await work(items[i++]!);
    }),
  );
}

/** Положить объект и убедиться, что лёг целиком. `readBack` — прочитать обратно и сверить каждый байт. */
async function putSealed(o: CopyOptions, name: string, meta: Meta, body: ReadableStream<Uint8Array>, readBack: boolean): Promise<IndexObject> {
  const sent = createHash("sha256");
  let size = 0;
  const count = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      sent.update(chunk);
      size += chunk.length;
      ctl.enqueue(chunk);
    },
  });
  await o.target.putStream(o.bucket, name, seal(o.pub, name, meta, body).pipeThrough(count), { contentType: "application/octet-stream" });
  const head = await o.target.head(o.bucket, name);
  if (head?.size !== size) throw new BackupError("объект копии лёг не целиком");
  if (readBack) {
    const got = createHash("sha256");
    const obj = await o.target.get(o.bucket, name);
    if (obj) for await (const chunk of obj.body as unknown as AsyncIterable<Uint8Array>) got.update(chunk);
    if (got.digest("hex") !== sent.digest("hex")) throw new BackupError("объект копии прочитался не таким, каким записан");
  }
  return { name, size };
}

export async function runCopy(o: CopyOptions): Promise<CopyResult> {
  const run = runName(o.now);
  const seals = sealId(o.pub);
  const before = await readIndexes(o.target, o.bucket);

  const migrations = await o.dumps.migrations();
  const db = await putSealed(o, `db/${run}.bin`, { kind: "db" }, o.dumps.main(), true);
  const keys = await putSealed(o, `keys/${run}.bin`, { kind: "keys" }, o.dumps.keystore(), true);

  // Уже лежит, если номер есть в списке живой копии И объект на месте того же размера; остатки оборванного прогона — заново.
  const known = new Map(before.flatMap((x) => x.files));
  const present = new Map((await tree(o.target, o.bucket, "files", 1)).map((e) => [e.path, e.size]));
  const all: { id: string; bucket: string; path: string; size: number }[] = [];
  for (const bucket of BACKUP_BUCKETS) {
    for (const e of await listTree(o.source, bucket, "", LIST_DEPTH)) {
      const id = createHmac("sha256", o.nameKey).update(JSON.stringify([seals, bucket, e.path, e.size, e.updatedAt])).digest("hex");
      all.push({ id, bucket, path: e.path, size: e.size });
    }
  }
  const sizes = new Map<string, number>();
  const fresh = all.filter((f) => {
    const size = known.get(f.id);
    if (size === undefined || present.get(fileObject(f.id)) !== size) return true;
    sizes.set(f.id, size);
    return false;
  });
  const want = fresh.reduce((n, f) => n + f.size, 0);
  if (want > o.maxNewBytes) throw new BackupError(`новых файлов ${mb(want)} МБ, а разрешено ${mb(o.maxNewBytes)} МБ за прогон — файлы не читали`);

  let gone = 0;
  await pool(fresh, async (f) => {
    const obj = await o.source.get(f.bucket, f.path);
    if (!obj) {
      gone++;
      return;
    }
    const put = await putSealed(o, fileObject(f.id), { bucket: f.bucket, path: f.path, type: obj.contentType }, obj.body, false);
    sizes.set(f.id, put.size);
  });

  const files = all.filter((f) => sizes.has(f.id));
  const manifestBody: Manifest = { migrations, files: files.map(({ id, bucket, path }) => ({ id, bucket, path })) };
  const manifest = await putSealed(o, `manifests/${run}.bin`, { kind: "manifest" }, bytesStream(new Uint8Array(Buffer.from(JSON.stringify(manifestBody)))), true);
  const index: RunIndex = {
    v: 1,
    run,
    at: o.now.toISOString(),
    seal: seals,
    migration: migrations.at(-1) ?? null,
    db,
    keys,
    manifest,
    files: files.map((f) => [f.id, sizes.get(f.id)!]),
  };
  await o.target.put(o.bucket, indexName(run), new Uint8Array(Buffer.from(JSON.stringify(index))), { contentType: "application/json" });

  const shrunk = !o.allowShrink && before.some((x) => files.length < x.files.length * SHRINK || db.size < x.db.size * SHRINK || keys.size < x.keys.size * SHRINK);
  const kept = shrunk ? [index, ...before] : [index, ...before.filter((x) => o.now.getTime() - Date.parse(x.at) < (o.keepDays ?? KEEP_DAYS) * DAY)];
  const removed = shrunk ? 0 : await prune(o, kept);
  return {
    run,
    files: files.length,
    newFiles: fresh.length - gone,
    newBytes: want,
    gone,
    dbBytes: db.size,
    runsKept: kept.length,
    removed,
    shrunk,
  };
}

/** Убрать всё, на что не ссылается ни одна живая копия. Ключи семей — только у самой свежей: обещание ADR 0002 — 7 дней. */
async function prune(o: CopyOptions, kept: RunIndex[]): Promise<number> {
  const live = new Set<string>();
  kept.forEach((x, i) => {
    live.add(indexName(x.run)).add(x.db.name).add(x.manifest.name);
    if (i === 0) live.add(x.keys.name);
    for (const [id] of x.files) live.add(fileObject(id));
  });
  let removed = 0;
  // Списки — первыми: оборвётся уборка — останутся лишние объекты (их уберёт следующая), а не список без объектов.
  for (const dir of ["index", "keys", "db", "manifests", "files"]) {
    const dead = (await tree(o.target, o.bucket, dir, 1)).filter((e) => !live.has(e.path)).map((e) => e.path);
    await o.target.delete(o.bucket, dead);
    removed += dead.length;
  }
  return removed;
}

export const mb = (n: number) => (n / 1024 / 1024).toFixed(1);
