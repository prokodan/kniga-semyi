// Р-Ф2: проверить копию или восстановить из неё (docs/BACKUP.md). Нужен закрытый ключ — запускать только на компьютере Данила.
// Печатает только числа.
//   npx tsx scripts/backup-restore.ts list                         какие копии есть
//   npx tsx scripts/backup-restore.ts verify  [--run <копия>]      открыть всё до последнего байта, ничего не записывая
//   npx tsx scripts/backup-restore.ts db      [--run <копия>]      база → RESTORE_DB_URL (пустая, с миграциями)
//   npx tsx scripts/backup-restore.ts files   [--run <копия>]      файлы → RESTORE_S3_* (можно повторять после обрыва)
import { readFileSync } from "node:fs";
import { EnvUnsealer, parseSealPrivateKey } from "../lib/db/keys/sealed";
import { mb, readIndexes } from "../lib/backup/copy";
import { restoreDatabase } from "../lib/backup/pg";
import { latestKeys, openObject, pickRun, restoreFiles, verifyCopy } from "../lib/backup/restore";
import { BackupError } from "../lib/backup/seal";
import { main, need, s3 } from "./backup-env";

main("не вышло", async () => {
  const [cmd, ...args] = process.argv.slice(2);
  const at = args.indexOf("--run");
  const run = at >= 0 ? args[at + 1] : undefined;
  if (at >= 0 && !run) throw new BackupError("--run — имя копии из list");
  const store = s3("BACKUP_S3");
  const bucket = need("BACKUP_S3_BUCKET");
  if (cmd === "list") {
    for (const x of await readIndexes(store, bucket)) console.log(`${x.run}  база ${mb(x.db.size)} МБ, файлов ${x.files.length}, миграция ${x.migration}`);
    return;
  }

  let pem: string;
  try {
    pem = readFileSync(need("BACKUP_PRIVATE_KEY_FILE"), "utf8");
  } catch (e) {
    throw e instanceof BackupError ? e : new BackupError("файл закрытого ключа не читается");
  }
  const key = parseSealPrivateKey(pem);
  if (!key) throw new BackupError("в файле не закрытый ключ RSA 3072–4096");
  const copy = { store, bucket, unsealer: new EnvUnsealer(key) };

  if (cmd === "verify") {
    const r = await verifyCopy(copy, run);
    console.log(`✓ копия ${r.run} открывается целиком: база ${mb(r.dbBytes)} МБ, файлов ${r.files} (${mb(r.bytes)} МБ)`);
  } else if (cmd === "db") {
    const { index, manifest } = await pickRun(copy, run);
    await restoreDatabase(
      need("RESTORE_DB_URL"),
      manifest.migrations,
      async () => (await openObject(copy, index.db.name)).body,
      async () => (await openObject(copy, await latestKeys(copy))).body,
    );
    console.log(`✓ база восстановлена из копии ${index.run}`);
  } else if (cmd === "files") {
    const { index, manifest } = await pickRun(copy, run);
    const r = await restoreFiles(copy, manifest, s3("RESTORE_S3"));
    console.log(`✓ файлы копии ${index.run}: положено ${r.put}, уже лежали ${r.skipped}`);
  } else throw new BackupError("команда — list, verify, db или files");
});
