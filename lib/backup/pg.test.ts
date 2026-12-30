// Р-Ф2: настоящий круг pg_dump → шифрование → pg_restore на временном Postgres с вымышленными строками. Сервер поднимается сам из
// установленных программ (на машинах GitHub они есть) или берётся из BACKUP_TEST_PG_URL (пустой сервер, где можно создавать базы).
// Нет ни того, ни другого — тесты с базой пропускаются.
import { execFileSync } from "node:child_process";
import { generateKeyPairSync, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { EnvUnsealer } from "../db/keys/sealed";
import { MemoryObjectStore } from "../db/storage/memory";
import { getBytes } from "../db/storage/types";
import { runCopy } from "./copy";
import { dumpRows, pgDirs, pgDumps, pgEnv, programs, query, restoreDatabase, safeCodes } from "./pg";
import { latestKeys, openObject, pickRun } from "./restore";

const ROOT = "/usr/lib/postgresql";
const bin = existsSync(ROOT) ? readdirSync(ROOT).sort((a, b) => Number(b) - Number(a)).map((v) => path.join(ROOT, v, "bin")).find((d) => existsSync(path.join(d, "initdb"))) : undefined;
const own = !process.env.BACKUP_TEST_PG_URL && bin && process.getuid?.() !== 0;
const SECRET = "Выдуманная бабушка Аграфена";

const SCHEMA = `
  create table public.families (id uuid primary key, title text not null);
  create table public.stories (id bigint generated always as identity primary key, family_id uuid not null references public.families(id), body text);
  create table public.ai_cache (hash text primary key, answer text);
  create table public.settings (key text primary key, value text);
  insert into public.settings values ('from_migration', 'old');
  create function public.touch() returns trigger language plpgsql as $$ begin new.body := 'триггер испортил'; return new; end $$;
  create trigger t before insert on public.stories for each row execute function public.touch();
  create schema keystore;
  create table keystore.family_keys (family_id uuid primary key, wrapped_dek bytea not null);
  create schema supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key);
  insert into supabase_migrations.schema_migrations values ('1'), ('2');`;
const DATA = `
  insert into public.families values ('11111111-2222-4333-8444-555555555555', '${SECRET}');
  alter table public.stories disable trigger t;
  insert into public.stories (family_id, body) select '11111111-2222-4333-8444-555555555555', '${SECRET}' || chr(10) || '\\.' || chr(10) || n from generate_series(1, 5000) n;
  alter table public.stories enable trigger t;
  insert into public.ai_cache values ('h', 'ответ модели');
  update public.settings set value = 'new';
  insert into keystore.family_keys values ('11111111-2222-4333-8444-555555555555', '\\x0102ff');`;
const SNAPSHOT = `select md5(string_agg(x, '|' order by x)) from (
  select f::text x from public.families f union all select s::text from public.stories s union all select s::text from public.settings s
  union all select k::text from keystore.family_keys k) t`;

describe("сообщения программ базы", () => {
  it("наружу идут только коды, адрес с паролем разбирается в окружение", () => {
    expect(safeCodes(`psql:<stdin>:3: ERROR:  23505\nDETAIL: Key (title)=(${SECRET})`)).toBe(", SQLSTATE 23505");
    expect(safeCodes(`ERROR:  duplicate key ${SECRET}`)).toBe("");
    expect(pgEnv("postgresql://u.ref:p%40ss@h.example:6543/postgres")).toMatchObject({ PGHOST: "h.example", PGPORT: "6543", PGUSER: "u.ref", PGPASSWORD: "p@ss", PGSSLMODE: "require" });
    expect(() => pgEnv("не адрес")).toThrow("не разобрать");
  });

  it("причину обрыва связи говорим словами, без адреса и имени", () => {
    expect(safeCodes('FATAL:  password authentication failed for user "postgres"')).toBe(": база не приняла пароль");
    expect(safeCodes('could not translate host name "db.example"')).toContain("нет связи");
  });

  it("установщик Windows: программы новой версии — первыми", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "backup-win-"));
    for (const v of ["9", "17", "18", "18-beta"]) mkdirSync(path.join(dir, "PostgreSQL", v), { recursive: true });
    expect(pgDirs("win32", dir)).toEqual(["18", "17", "9"].map((v) => path.join(dir, "PostgreSQL", v, "bin")));
    rmSync(dir, { recursive: true, force: true });
    expect(pgDirs("win32", dir)).toEqual([]);
  });
});

describe.skipIf(!own && !process.env.BACKUP_TEST_PG_URL)("настоящий Postgres", () => {
  let dir = "";
  let base = process.env.BACKUP_TEST_PG_URL ?? "";
  const db = (name: string) => {
    const u = new URL(base);
    u.pathname = `/${name}`;
    return u.toString();
  };
  const make = async (name: string, sql: string) => {
    await query(db("postgres"), `drop database if exists ${name} with (force)`);
    await query(db("postgres"), `create database ${name}`);
    await query(db(name), sql);
    return db(name);
  };
  const keys = generateKeyPairSync("rsa", { modulusLength: 3072 });

  beforeAll(() => {
    if (!own) return;
    dir = mkdtempSync(path.join(tmpdir(), "backup-pg-"));
    const port = 20000 + Math.floor(Math.random() * 20000);
    execFileSync(path.join(bin!, "initdb"), ["-D", path.join(dir, "data"), "-U", "postgres", "--auth=trust", "-E", "UTF8", "--no-sync"], { stdio: "ignore" });
    execFileSync(path.join(bin!, "pg_ctl"), ["-D", path.join(dir, "data"), "-w", "-l", path.join(dir, "log"), "-o", `-p ${port} -k ${dir} -c listen_addresses=127.0.0.1 -c fsync=off`, "start"], { stdio: "ignore" });
    base = `postgresql://postgres@127.0.0.1:${port}/postgres?sslmode=disable`;
  }, 60_000);
  afterAll(() => {
    if (!dir) return;
    execFileSync(path.join(bin!, "pg_ctl"), ["-D", path.join(dir, "data"), "-m", "immediate", "stop"], { stdio: "ignore" });
    rmSync(dir, { recursive: true, force: true });
  });

  const copyOf = async (url: string) => {
    const store = new MemoryObjectStore();
    await runCopy({ source: new MemoryObjectStore(), target: store, bucket: "c", pub: keys.publicKey, nameKey: randomBytes(32), dumps: pgDumps(url), now: new Date(), maxNewBytes: 1 });
    const copy = { store, bucket: "c", unsealer: new EnvUnsealer(keys.privateKey) };
    const { index, manifest } = await pickRun(copy);
    const main = async () => (await openObject(copy, index.db.name)).body;
    const keystore = async () => (await openObject(copy, await latestKeys(copy))).body;
    return { copy, index, manifest, main, keystore };
  };

  it("строки, счётчики и ключи возвращаются как были; кэш моделей — пустой; триггеры при заливке молчат", async () => {
    const from = await make("backup_from", SCHEMA + DATA);
    const c = await copyOf(from);
    expect(Buffer.from((await getBytes(c.copy.store, "c", c.index.db.name))!.bytes).includes(Buffer.from("PGDMP"))).toBe(false);
    // строки считаются по самому дампу, без базы: перенос строки внутри рассказа — не новая строка таблицы
    expect(await programs()).toMatch(/^\d+/);
    expect(Object.fromEntries(await dumpRows(await c.main()))).toEqual({ "public.families": 1, "public.settings": 1, "public.stories": 5000 });
    expect(Object.fromEntries(await dumpRows(await c.keystore()))).toEqual({ "keystore.family_keys": 1 });
    await expect(dumpRows((await openObject({ ...c.copy, unsealer: new EnvUnsealer(keys.privateKey) }, c.index.manifest.name)).body)).rejects.toThrow("pg_restore");
    const to = await make("backup_to", SCHEMA);
    await restoreDatabase(to, c.manifest.migrations, c.main, c.keystore);
    expect(await query(to, SNAPSHOT)).toEqual(await query(from, SNAPSHOT));
    expect(await query(to, "select count(*) from public.ai_cache")).toEqual(["0"]);
    // счётчик номеров продолжает с места: следующая строка не упрётся в занятый номер
    expect(await query(to, "insert into public.stories (family_id) select id from public.families returning id")).toEqual(["5001"]);
    // вторая заливка в уже живую базу — отказ
    await expect(restoreDatabase(to, c.manifest.migrations, c.main, c.keystore)).rejects.toThrow("уже есть семьи");
  }, 60_000);

  it("испорченная копия, другой набор миграций — база остаётся пустой", async () => {
    const c = await copyOf(await make("backup_from2", SCHEMA + DATA));
    const to = await make("backup_to2", SCHEMA);
    await expect(restoreDatabase(to, ["1"], c.main, c.keystore)).rejects.toThrow("миграции");
    const name = await latestKeys(c.copy);
    const bytes = (await getBytes(c.copy.store, "c", name))!.bytes;
    bytes[bytes.length - 20]! ^= 1;
    await c.copy.store.put("c", name, bytes, { contentType: "x" });
    await expect(restoreDatabase(to, c.manifest.migrations, c.main, c.keystore)).rejects.toThrow();
    expect(await query(to, "select count(*) from public.families")).toEqual(["0"]);
    expect(await query(to, "select value from public.settings")).toEqual(["old"]);
  }, 60_000);

  it("ошибка базы не выносит наружу значения строк", async () => {
    const to = await make("backup_err", SCHEMA + DATA);
    const e = await query(to, `insert into public.families values ('11111111-2222-4333-8444-555555555555', '${SECRET}')`).catch((x: Error) => x);
    expect(String(e)).toContain("23505");
    expect(String(e)).not.toContain("Аграфена");
  }, 60_000);
});
