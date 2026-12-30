// Ф7: одна зашифрованная копия прода на компьютер Данила, ключ отдельно. По шагам — docs/BACKUP_LOCAL.md. Сам ничего не запускает
// и расписания не имеет. Из базы и файлов приложения только читает; печатает только числа.
//   npx tsx scripts/backup-local.ts start                  папка с ключом и файл настроек (существующий ключ не затирает)
//   npx tsx scripts/backup-local.ts check                  всё ли готово и сколько скачается; ничего не копирует
//   npx tsx scripts/backup-local.ts copy                   сделать копию, открыть её ключом и сверить с продом
//   npx tsx scripts/backup-local.ts verify [--key <файл>]  открыть готовую копию ещё раз (сеть не нужна)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { BACKUP_BUCKETS, mb, runCopy } from "../lib/backup/copy";
import { databaseUrl, parseSettings, projectOf, SETTINGS_TEMPLATE } from "../lib/backup/settings";
import { dumpRows, pgDumps, programs, query } from "../lib/backup/pg";
import { openObject, pickRun, verifyCopy } from "../lib/backup/restore";
import { BackupError } from "../lib/backup/seal";
import { listTree } from "../lib/db/storage/types";
import { createKeys, folder, KEY_FILES, main, nameKey, publicKey, s3, unsealer } from "./backup-env";

// Домашняя папка, а не «Документы» и «Рабочий стол»: те часто сами уезжают в iCloud и OneDrive.
const COPY = path.join(homedir(), "kniga-kopiya");
const KEYS = path.join(homedir(), "kniga-kluch");
const SETTINGS = path.join(KEYS, "nastroiki.txt");
const CMD = "npx tsx scripts/backup-local.ts";

/** Что сверяем с продом строка в строку: пустая или обрезанная база сразу видна. */
const COUNTED = ["public.families", "public.stories", "keystore.family_keys"] as const;
const NAMED = ["семей", "рассказов", "ключей семей"] as const;
const COUNT_SQL = COUNTED.map((t, i) => `select ${i} as n, count(*) from ${t}`).join(" union all ") + " order by n";

function settings() {
  let file: string;
  try {
    file = readFileSync(SETTINGS, "utf8");
  } catch {
    throw new BackupError(`нет файла настроек — сначала ${CMD} start`);
  }
  const v = parseSettings(file);
  const db = databaseUrl(v.BACKUP_SOURCE_DB_URL!, v.BACKUP_SOURCE_DB_PASSWORD!);
  const project = projectOf(db, v.BACKUP_SOURCE_S3_ENDPOINT!);
  Object.assign(process.env, v);
  return { db, project, source: s3("BACKUP_SOURCE_S3") };
}
const keyFile = (name: string) => path.join(KEYS, name);

async function start() {
  mkdirSync(KEYS, { recursive: true, mode: 0o700 });
  if (Object.values(KEY_FILES).some((f) => existsSync(keyFile(f)))) console.log("  ключ уже есть — не трогаю");
  else {
    createKeys(KEYS);
    console.log(`✓ ключ создан: ${keyFile(KEY_FILES.secret)}`);
  }
  if (existsSync(SETTINGS)) console.log("  файл настроек уже есть — не трогаю");
  else {
    writeFileSync(SETTINGS, SETTINGS_TEMPLATE, { mode: 0o600, flag: "wx" });
    console.log("✓ файл настроек создан");
  }
  console.log(`Теперь заполните ${SETTINGS}`);
}

const counts = async (db: string) => (await query(db, COUNT_SQL)).map((l) => Number(l.split("|")[1]));

async function check() {
  const { db, project, source } = settings();
  const mine = await programs();
  console.log(`✓ программы Postgres: версия ${mine}`);
  if (project) console.log(`  проект Supabase: ${project}`);
  const [server] = await query(db, "show server_version");
  if (parseInt(mine) < parseInt(server!)) throw new BackupError(`программы Postgres (${mine}) старее базы (${server}) — поставьте версию ${parseInt(server!)} или новее`);
  const [size] = await query(db, "select pg_database_size(current_database())");
  const rows = await counts(db);
  console.log(`✓ база отвечает: версия ${server!.split(" ")[0]}, ${mb(Number(size))} МБ; ${rows.map((n, i) => `${NAMED[i]} ${n}`).join(", ")}`);
  let files = 0;
  let bytes = 0;
  try {
    for (const bucket of BACKUP_BUCKETS)
      for (const e of await listTree(source, bucket, "", 32)) {
        files++;
        bytes += e.size;
      }
  } catch {
    throw new BackupError("файлы не отвечают — проверьте четыре строки BACKUP_SOURCE_S3_… в настройках и включён ли S3 в Supabase");
  }
  console.log(`✓ файлы отвечают: ${files}, ${mb(bytes)} МБ\n✓ всё готово. Дальше: ${CMD} copy`);
}

async function open(key: string) {
  const copy = { ...folder(COPY), unsealer: unsealer(key) };
  const r = await verifyCopy(copy);
  const { index } = await pickRun(copy, r.run);
  const rows = new Map([...(await dumpRows((await openObject(copy, index.db.name)).body)), ...(await dumpRows((await openObject(copy, index.keys.name)).body))]);
  const got = COUNTED.map((t) => rows.get(t));
  if (got.some((n) => n === undefined)) throw new BackupError("в копии базы нет семей, рассказов или ключей");
  console.log(`✓ копия ${r.run} открылась ключом целиком: файлов ${r.files} (${mb(r.bytes)} МБ), база ${mb(r.dbBytes)} МБ`);
  return { files: r.files, rows: got as number[] };
}

async function copy(args: string[]) {
  const at = args.indexOf("--max-mb");
  const maxMb = at >= 0 ? Number(args[at + 1]) : 1024;
  if (!(maxMb > 0)) throw new BackupError("--max-mb — число мегабайт");
  const { db, source } = settings();
  await programs();
  try {
    process.env.BACKUP_PUBLIC_KEY = readFileSync(keyFile(KEY_FILES.open), "utf8");
    process.env.BACKUP_NAME_KEY = readFileSync(keyFile(KEY_FILES.names), "utf8");
  } catch {
    throw new BackupError(`в папке ключа не хватает файлов — сначала ${CMD} start`);
  }
  console.log("Копирую. Окно не закрывайте, пока не появится итог.");
  const before = await counts(db);
  const { store: target, bucket } = folder(COPY);
  const r = await runCopy({
    source,
    target,
    bucket,
    pub: publicKey(),
    nameKey: nameKey(),
    dumps: pgDumps(db),
    now: new Date(),
    maxNewBytes: maxMb * 1024 * 1024,
    allowShrink: args.includes("--allow-shrink"),
    keepDays: 0,
  });
  const after = await counts(db);
  console.log(`✓ скачано и зашифровано: ${COPY}`);
  if (r.gone) console.log(`  файлов удалили в проде, пока шла копия: ${r.gone}`);

  const key = keyFile(KEY_FILES.secret);
  if (!existsSync(key)) {
    console.log(`  закрытого ключа здесь нет — проверьте копию: ${CMD} verify --key <файл>`);
  } else {
    const got = await open(key);
    // Прод живой: пока идёт копия, строк может стать больше или меньше — верно любое число между «до» и «после».
    const bad = got.rows.filter((n, i) => n < Math.min(before[i]!, after[i]!) || n > Math.max(before[i]!, after[i]!));
    got.rows.forEach((n, i) => console.log(`  ${NAMED[i]}: в проде ${after[i]}, в копии ${n}`));
    console.log(`  файлов: в проде ${r.files}, в копии ${got.files}`);
    if (bad.length || got.files !== r.files) throw new BackupError(`числа не сошлись — повторите ${CMD} copy`);
    console.log("✓ копия сошлась с продом. Теперь уберите ключ с компьютера (шаг 6 инструкции)");
  }
  if (!r.shrunk) return;
  console.error("✗ копия вдвое меньше прежней: прежняя оставлена рядом. Проверьте прод; если так и надо — повторите с --allow-shrink");
  return 2;
}

main("не вышло", async () => {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === "start") return start();
  if (cmd === "check") return check();
  if (cmd === "copy") return copy(args);
  if (cmd === "verify") {
    const at = args.indexOf("--key");
    if (at >= 0 && !args[at + 1]) throw new BackupError("--key — файл закрытого ключа");
    const { rows } = await open(at >= 0 ? path.resolve(args[at + 1]!) : keyFile(KEY_FILES.secret));
    console.log(`  внутри: ${rows.map((n, i) => `${NAMED[i]} ${n}`).join(", ")}`);
    return;
  }
  throw new BackupError("команда — start, check, copy или verify");
});
