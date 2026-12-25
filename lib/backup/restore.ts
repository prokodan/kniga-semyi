// Р-Ф2: чтение копии закрытым ключом — проверка и восстановление (docs/BACKUP.md). Запуск — scripts/backup-restore.ts.
import type { Unsealer } from "../db/keys/sealed";
import type { ObjectStore } from "../db/storage/types";
import { fileObject, pool, readIndexes, type CopyStore, type Manifest, type RunIndex } from "./copy";
import { BackupError, open, type Meta } from "./seal";

export interface CopySource {
  store: CopyStore;
  bucket: string;
  unsealer: Unsealer;
}

/** Сколько байт в потоке (и что он дочитывается до конца: обрезку и порчу ловит последний блок). */
async function drain(body: ReadableStream<Uint8Array>): Promise<number> {
  let n = 0;
  for await (const chunk of body as unknown as AsyncIterable<Uint8Array>) n += chunk.length;
  return n;
}

export async function pickRun(c: CopySource, run?: string): Promise<{ index: RunIndex; manifest: Manifest }> {
  const all = await readIndexes(c.store, c.bucket);
  const index = run ? all.find((x) => x.run === run) : all[0];
  if (!index) throw new BackupError(run ? "такой копии нет" : "в хранилище нет ни одной законченной копии");
  if (index.seal !== c.unsealer.id) throw new BackupError("копия сделана под другую пару ключей");
  const { body } = await openObject(c, index.manifest.name);
  const manifest = JSON.parse(await new Response(body).text()) as Manifest;
  if (manifest.files.length !== index.files.length) throw new BackupError("описание копии не сходится со списком");
  return { index, manifest };
}

/** Ключи семей хранятся только у последней копии; к более старой базе подходят они же (docs/BACKUP.md). */
export async function latestKeys(c: CopySource): Promise<string> {
  const [last] = await readIndexes(c.store, c.bucket);
  if (!last) throw new BackupError("в хранилище нет ни одной законченной копии");
  return last.keys.name;
}

export async function openObject(c: CopySource, name: string): Promise<{ meta: Meta; body: ReadableStream<Uint8Array> }> {
  const obj = await c.store.get(c.bucket, name);
  if (!obj) throw new BackupError("в копии не хватает объекта");
  return open(c.unsealer, name, obj.body);
}

async function openFile(c: CopySource, f: Manifest["files"][number]) {
  const got = await openObject(c, fileObject(f.id));
  if (got.meta.bucket !== f.bucket || got.meta.path !== f.path) throw new BackupError("файл копии не сходится с описанием");
  return got;
}

/** Открыть всё, ничего не записывая: база, ключи, каждый файл до последнего байта. */
export async function verifyCopy(c: CopySource, run?: string): Promise<{ run: string; files: number; bytes: number; dbBytes: number }> {
  const { index, manifest } = await pickRun(c, run);
  const dbBytes = await drain((await openObject(c, index.db.name)).body);
  await drain((await openObject(c, await latestKeys(c))).body);
  let bytes = 0;
  await pool(manifest.files, async (f) => {
    const n = await drain((await openFile(c, f)).body);
    bytes += n;
  });
  return { run: index.run, files: manifest.files.length, bytes, dbBytes };
}

/** Разложить файлы копии по бакетам нового проекта. Уже лежащий файл не трогаем: повтор после обрыва продолжает с места. */
export async function restoreFiles(c: CopySource, manifest: Manifest, target: ObjectStore): Promise<{ put: number; skipped: number }> {
  let put = 0;
  let skipped = 0;
  await pool(manifest.files, async (f) => {
    if (await target.head(f.bucket, f.path)) {
      skipped++;
      return;
    }
    const { meta, body } = await openFile(c, f);
    await target.putStream(f.bucket, f.path, body, { contentType: String(meta.type || "application/octet-stream") });
    put++;
  });
  return { put, skipped };
}
