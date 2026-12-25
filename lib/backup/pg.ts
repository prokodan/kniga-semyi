// Р-Ф2: база копии — через pg_dump / pg_restore / psql, потоками: открытого дампа нет ни на диске, ни в журнале.
// Пароль уходит программам через окружение (в списке процессов его не видно), их сообщения наружу не печатаем: в тексте ошибки
// Postgres бывают значения строк. Вместо них — имя программы, код выхода и коды SQLSTATE.
import { spawn } from "node:child_process";
import { Readable } from "node:stream";
import { concatStreams } from "../db/storage/crypto";
import type { Dumps } from "./copy";
import { BackupError } from "./seal";

/** Пустая таблица в копии: ответы моделей — временные, 55 из 79 МБ базы (ARCH_PLAN §1); приложение собирает их заново. */
const SKIP_DATA = "public.ai_cache";

export function pgEnv(url: string): Record<string, string | undefined> {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw new BackupError("адрес базы не разобрать");
  }
  return {
    PATH: process.env.PATH,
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
  const codes = [...new Set([...stderr.matchAll(/(?:ERROR|FATAL):\s+([0-9A-Z]{5})(?=\s|$)/g)].map((m) => m[1]!))];
  return codes.length ? `, SQLSTATE ${codes.slice(0, 5).join(" ")}` : "";
}

/** Запустить программу: вход — поток (если есть), выход — поток; ненулевой код обрывает выход ошибкой. */
function run(cmd: string, args: string[], env: Record<string, string | undefined>, input?: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const p = spawn(cmd, args, { env: env as NodeJS.ProcessEnv, stdio: ["pipe", "pipe", "pipe"] });
  let err = "";
  p.stderr.on("data", (c: Buffer) => (err = (err + c.toString("utf8")).slice(-64 * 1024)));
  const done = new Promise<void>((ok, fail) => {
    p.on("error", () => fail(new BackupError(`${cmd} не запустился — установлен ли он?`)));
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
