// Р-Ф2: сделать одну зашифрованную копию базы и файлов вне Supabase (docs/BACKUP.md). Расписания нет: включает Данил.
// Из базы и бакетов приложения только читает. Печатает только числа. Закрытого ключа здесь нет и быть не должно.
//   npx tsx scripts/backup-copy.ts [--max-mb 1024] [--allow-shrink]
import { parseSealPublicKey } from "../lib/db/keys/sealed";
import { mb, runCopy } from "../lib/backup/copy";
import { pgDumps } from "../lib/backup/pg";
import { BackupError } from "../lib/backup/seal";
import { main, need, s3 } from "./backup-env";

main("копия не сделана", async () => {
  const args = process.argv.slice(2);
  const at = args.indexOf("--max-mb");
  const maxMb = at >= 0 ? Number(args[at + 1]) : 1024;
  if (!(maxMb > 0)) throw new BackupError("--max-mb — число мегабайт");
  const pub = parseSealPublicKey(need("BACKUP_PUBLIC_KEY"));
  if (!pub) throw new BackupError("BACKUP_PUBLIC_KEY — не открытый ключ RSA 3072–4096");
  const nameKey = Buffer.from(need("BACKUP_NAME_KEY"), "base64");
  if (nameKey.length < 32) throw new BackupError("BACKUP_NAME_KEY короче 32 байт");

  const r = await runCopy({
    source: s3("BACKUP_SOURCE_S3"),
    target: s3("BACKUP_S3"),
    bucket: need("BACKUP_S3_BUCKET"),
    pub,
    nameKey,
    dumps: pgDumps(need("BACKUP_SOURCE_DB_URL")),
    now: new Date(),
    maxNewBytes: maxMb * 1024 * 1024,
    allowShrink: args.includes("--allow-shrink"),
  });
  console.log(`✓ копия ${r.run}: база ${mb(r.dbBytes)} МБ; файлов ${r.files}, новых ${r.newFiles} (${mb(r.newBytes)} МБ), исчезли по ходу ${r.gone}`);
  console.log(`  живых копий ${r.runsKept}, убрано старых объектов ${r.removed}`);
  if (!r.shrunk) return;
  console.error("✗ копия вдвое меньше одной из прежних: старые копии оставлены. Проверьте прод; если так и надо — повторите с --allow-shrink");
  return 2;
});
