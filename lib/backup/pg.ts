// Р-Ф2: база копии — через pg_dump / pg_restore / psql, потоками: открытого дампа нет ни на диске, ни в журнале.
// Пароль уходит программам через окружение (в списке процессов его не видно), их сообщения наружу не печатаем: в тексте ошибки
// Postgres бывают значения строк. Вместо них — имя программы, код выхода и коды SQLSTATE.
import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { concatStreams } from "../db/storage/crypto";
import type { Dumps } from "./copy";
import { BackupError } from "./seal";

/** Пустая таблица в копии: ответы моделей — временные, 55 из 79 МБ базы (ARCH_PLAN §1); приложение собирает их заново. */
const SKIP_DATA = "public.ai_cache";

/** Куда программы базы ставят установщики macOS и Windows: в PATH они сами не попадают. Новые версии — первыми. */
export function pgDirs(platform: NodeJS.Platform = process.platform, programFiles = process.env.ProgramFiles ?? "C:\\Program Files"): string[] {
  const versions = (root: string) => {
    const names = existsSync(root) ? readdirSync(root).filter((v) => /^\d+$/.test(v)) : [];
    return names.sort((a, b) => Number(b) - Number(a)).map((v) => path.join(root, v, "bin"));
  };
  if (platform === "darwin") return [...versions("/Library/PostgreSQL"), "/opt/homebrew/opt/libpq/bin", "/usr/local/opt/libpq/bin"].filter((d) => existsSync(d));
  if (platform === "win32") return versions(path.join(programFiles, "PostgreSQL"));
  return [];
}

export function pgEnv(url: string): Record<string, string | undefined> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new BackupError("адрес базы не разобрать");
  }
  return {
    PATH: [...pgDirs(), process.env.PATH ?? ""].join(path.delimiter),
    ...(process.platform === "win32" ? { SystemRoot: process.env.SystemRoot } : {}), // без неё программы Windows не выходят в сеть
    PGHOST: decodeURIComponent(u.hostname),
    PGPORT: u.port || "5432",
    PGUSER: decodeURIComponent(u.username),
    PGPASSWORD: decodeURIComponent(u.password),
    PGDATABASE: decodeURIComponent(u.pathname.slice(1)) || "postgres",
    PGSSLMODE: u.searchParams.get("sslmode") ?? "require",
    PGCONNECT_TIMEOUT: "30",
  };
}

/** Коды SQLSTATE из сообщений программы — единственное, что из них можно показать. */
export function safeCodes(stderr: string): string {
  if (/server version mismatch/.test(stderr)) return ": программа старее сервера базы, нужна той же версии или новее";
  if (/authentication failed/i.test(stderr)) return ": база не приняла пароль";
  if (/tenant or user not found/i.test(stderr)) return ": такого проекта по этому адресу нет — скопируйте адрес базы заново";
  if (/could not translate host|timeout expired|timed out|refused|unreachable/i.test(stderr)) return ": нет связи с базой — проверьте интернет и адрес, отключите VPN";
  const codes = [...new Set([...stderr.matchAll(/(?:ERROR|FATAL):\s+([0-9A-Z]{5})(?=\s|$)/g)].map((m) => m[1]!))];
  return codes.length ? `, SQLSTATE ${codes.slice(0, 5).join(" ")}` : "";
}

/** Запустить программу: вход — поток (если есть), выход — поток; ненулевой код обрывает выход ошибкой. */
function run(cmd: string, args: string[], env: Record<string, string | undefined>, input?: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const p = spawn(cmd, args, { env: env as NodeJS.ProcessEnv, stdio: ["pipe", "pipe", "pipe"] });
  let err = "";
  p.stderr.on("data", (c: Buffer) => (err = (err + c.toString("utf8")).slice(-64 * 1024)));
  const done = new Promise<void>((ok, fail) => {
    p.on("error", () => fail(new BackupError(`${cmd} не запустился — установлены ли программы Postgres?`)));
    p.on("close", (code) => (code === 0 ? ok() : fail(new BackupError(`${cmd} завершился с кодом ${code}${safeCodes(err)}`))));
  });
  done.catch(() => undefined);
  let inputError: unknown;
  p.stdin.on("error", () => undefined); // программа закрылась раньше входа — причину скажет её код выхода
  if (input) {
    // Вход оборвался (копия испорчена) — программу убиваем: конец входа для psql означал бы «всё, фиксируй».
    Readable.fromWeb(input as Parameters<typeof Readable.fromWeb>[0])
      .on("error", (e) => {
        inputError = e;
        p.kill("SIGKILL");
      })
      .pipe(p.stdin);
  } else p.stdin.end();
  const out = p.stdout[Symbol.asyncIterator]() as AsyncIterator<Buffer>;
  return new ReadableStream<Uint8Array>({
    async pull(ctl) {
      const r = await out.next();
      if (!r.done) return ctl.enqueue(new Uint8Array(r.value));
      try {
        await done;
      } catch (e) {
        throw inputError ?? e;
      }
      ctl.close();
    },
    cancel() {
      p.kill("SIGKILL");
    },
  });
}

/** Все три программы на месте? Версия pg_dump, например «17.6». */
export async function programs(): Promise<string> {
  let version = "";
  for (const cmd of ["psql", "pg_restore", "pg_dump"]) version = await new Response(run(cmd, ["--version"], pgEnv("postgresql://localhost/postgres"))).text();
  return /(\d+(?:\.\d+)*)/.exec(version)?.[1] ?? "неизвестна";
}

const PSQL = ["-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-v", "VERBOSITY=sqlstate"];

export async function query(url: string, sql: string): Promise<string[]> {
  const text = await new Response(run("psql", [...PSQL, "-c", sql], pgEnv(url))).text();
  return text.split("\n").filter(Boolean);
}

const MIGRATIONS = "select version from supabase_migrations.schema_migrations order by version";
const DUMP = ["--format=custom", "--no-owner", "--no-privileges"];

export function pgDumps(url: string): Dumps {
  return {
    migrations: () => query(url, MIGRATIONS),
    main: () => run("pg_dump", [...DUMP, "--schema=public", `--exclude-table-data=${SKIP_DATA}`], pgEnv(url)),
    keystore: () => run("pg_dump", [...DUMP, "--schema=keystore"], pgEnv(url)),
  };
}

/** Прочитать дамп до конца и посчитать строки таблиц (без вставки в базу): копия не просто открылась, это целый дамп. */
export async function dumpRows(dump: ReadableStream<Uint8Array>): Promise<Map<string, number>> {
  const env = pgEnv("postgresql://localhost/postgres");
  const rows = new Map<string, number>();
  let table = "";
  let head = ""; // начала строки хватает: конец блока и имя таблицы стоят в начале, содержимое строк не держим
  const line = () => {
    if (table) {
      if (head === "\\.") table = "";
      else rows.set(table, rows.get(table)! + 1);
    } else {
      const m = /^COPY (\S+) \(/.exec(head);
      if (m) rows.set((table = m[1]!), 0);
    }
    head = "";
  };
  const out = run("pg_restore", ["--data-only", "--no-owner", "--no-privileges", "--file=-"], env, dump);
  for await (const chunk of out as unknown as AsyncIterable<Uint8Array>) {
    const b = Buffer.from(chunk.buffer, chunk.byteOffset, chunk.length);
    for (let at = 0; at < b.length; ) {
      const nl = b.indexOf(10, at);
      const end = nl < 0 ? b.length : nl;
      if (head.length < 200) head += b.toString("latin1", at, Math.min(end, at + 200)).replace(/\r$/, "");
      if (nl < 0) break;
      line();
      at = nl + 1;
    }
  }
  return rows;
}

const text = (s: string) => new Blob([s]).stream() as ReadableStream<Uint8Array>;

/**
 * Влить дампы в ПУСТУЮ базу, где уже применены миграции (схема, права, задания — из них). Одна транзакция: всё или ничего.
 * Отказ, если в базе есть хоть одна семья или набор миграций другой.
 */
export async function restoreDatabase(url: string, migrations: string[], main: () => Promise<ReadableStream<Uint8Array>>, keys: () => Promise<ReadableStream<Uint8Array>>): Promise<void> {
  const has = await query(url, MIGRATIONS);
  if (has.join() !== migrations.join())
    throw new BackupError(`миграции базы не те, что у копии: в базе ${has.length}, последняя ${has.at(-1) ?? "нет"}; нужно ${migrations.length}, последняя ${migrations.at(-1) ?? "нет"}`);
  const [families] = await query(url, "select count(*) from public.families");
  if (families !== "0") throw new BackupError("в базе уже есть семьи — восстанавливаем только в пустую");
  const tables = await query(url, "select format('%I.%I', schemaname, tablename) from pg_tables where schemaname in ('public', 'keystore') order by 1");

  const env = pgEnv(url);
  const sql = (dump: ReadableStream<Uint8Array>) => run("pg_restore", ["--data-only", "--no-owner", "--no-privileges", "--file=-"], env, dump);
  // Триггеры и внешние ключи на время заливки молчат (так же советует Supabase); то, что насеяли миграции, заменяет копия.
  const script = concatStreams([
    () => text(`set session_replication_role = replica;\ntruncate ${tables.join(", ")};\n`),
    async () => sql(await main()),
    async () => sql(await keys()),
  ]);
  await new Response(run("psql", [...PSQL, "--single-transaction", "-f", "-"], env, script)).arrayBuffer();
}
