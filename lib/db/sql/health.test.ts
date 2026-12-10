// #962: блок `sql` в /api/health — путь областей, режим пулера, ping; адреса базы и паролей в ответе нет.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SQL_AREAS } from "./areas";

vi.mock("server-only", () => ({}));

// пути всех областей из реестра (список растёт с переводом областей) — тест от него не зависит
const allAreas = (choice: "sql" | "supabase") => Object.fromEntries(Object.keys(SQL_AREAS).map((a) => [a, choice]));
// флаг repo_sql выключен: области с prod: true (S1б: auth — новая, сразу Kysely) — sql, остальные — supabase
const byProd = () => Object.fromEntries(Object.entries(SQL_AREAS).map(([a, v]) => [a, v.prod ? "sql" : "supabase"]));

const PW = "s3cret-pass";
const URL_POOLER = `postgres://u:${PW}@aws-0-eu.pooler.supabase.com:6543/postgres`;

async function load(env: Record<string, string | undefined>, getSqlImpl?: () => unknown) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) vi.stubEnv(k, "");
    else vi.stubEnv(k, v);
  }
  if (getSqlImpl) {
    const real = await vi.importActual<typeof import("./index")>("./index");
    vi.doMock("./index", () => ({ ...real, getSql: getSqlImpl }));
  }
  return import("./health");
}

describe("sqlHealth", () => {
  beforeEach(() => vi.stubEnv("FLAGS_ON", "none"));
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock("./index");
  });

  it("DATABASE_URL нет — configured false, режима нет, все области идут через supabase, ping не делаем", async () => {
    const { sqlHealth } = await load({ DATABASE_URL: undefined });
    expect(await sqlHealth({ deep: true })).toEqual({ configured: false, mode: null, areas: allAreas("supabase"), ping_ms: null });
  });

  it("пулер 6543 и флаг repo_sql выключен — mode transaction, области prod: false всё равно supabase", async () => {
    const { sqlHealth } = await load({ DATABASE_URL: URL_POOLER });
    expect(await sqlHealth()).toEqual({ configured: true, mode: "transaction", areas: byProd(), ping_ms: null });
  });

  it("флаг repo_sql включён окружением — области идут через sql", async () => {
    const { sqlHealth } = await load({ DATABASE_URL: URL_POOLER, FLAGS_ON: "repo_sql" });
    expect((await sqlHealth()).areas).toEqual(allAreas("sql"));
  });

  it("session (5432 на пулере) и direct (db.<ref>.supabase.co) различаются", async () => {
    expect((await (await load({ DATABASE_URL: "postgres://u:p@aws-0-eu.pooler.supabase.com:5432/postgres" })).sqlHealth()).mode).toBe("session");
    expect((await (await load({ DATABASE_URL: "postgres://u:p@db.abcdefgh.supabase.co:5432/postgres" })).sqlHealth()).mode).toBe("direct");
  });

  it("?deep=1: select 1 через getSql() — ping_ms число; без deep запрос не идёт", async () => {
    const execute = vi.fn(async () => ({ rows: [{ "?column?": 1 }] }));
    const fakeDb = { executeQuery: execute, getExecutor: () => ({ transformQuery: (n: unknown) => n, compileQuery: () => ({ sql: "select 1", parameters: [] }), executeQuery: execute, provideConnection: async (f: (c: unknown) => unknown) => f({ executeQuery: execute }) }) };
    const { sqlHealth } = await load({ DATABASE_URL: URL_POOLER }, () => fakeDb);
    expect((await sqlHealth()).ping_ms).toBeNull();
    expect(execute).not.toHaveBeenCalled();
    const deep = await sqlHealth({ deep: true });
    expect(typeof deep.ping_ms).toBe("number");
    expect(deep.ping_error).toBeUndefined();
  });

  it("?deep=1: база не ответила — ping_error с кодом, без текста ошибки, адреса и пароля", async () => {
    const boom = Object.assign(new Error(`connect ECONNREFUSED ${URL_POOLER}`), { code: "ECONNREFUSED" });
    const { sqlHealth } = await load({ DATABASE_URL: URL_POOLER }, () => ({ getExecutor: () => { throw boom; } }));
    const res = await sqlHealth({ deep: true });
    expect(res).toMatchObject({ configured: true, ping_ms: null, ping_error: "ECONNREFUSED" });
    const text = JSON.stringify(res);
    expect(text).not.toContain(PW);
    expect(text).not.toContain("pooler.supabase.com");
  });
});
