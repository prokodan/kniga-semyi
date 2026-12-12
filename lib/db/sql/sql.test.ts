// А3в: каркас слоя запросов в PGlite — тот же PostgresDialect Kysely, что в проде, на всех миграциях.
// Разбор типов (как supabase-js), транзакция, откат, вложенный withTx, очередь соединений; настройки пула; выбор пути.
import type { PGlite } from "@electric-sql/pglite";
import { sql } from "kysely";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chooseSqlPath, SQL_AREAS } from "./areas";
import { poolConfig, poolerMode } from "./config";
import { asRole, json, withTx, type Db, type DbOrTx } from "./core";
import { timestamptzToIso, toSafeNumber } from "./parsers";
import { migratedPglite, pgliteDb, type PglitePool } from "./testing/pglite";

let pg: PGlite;
let db: Db;
let pool: PglitePool;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db, pool } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const settings = () => db.selectFrom("bot_settings").select(["chat_id", "prefs"]).orderBy("chat_id").execute();

describe("типы значений — как отдавал supabase-js", () => {
  it("int8 → number, timestamptz → ISO UTC, date и numeric → строки, jsonb → объект", async () => {
    const { rows } = await sql<{ a: unknown; b: unknown; c: unknown; d: unknown; e: unknown; f: unknown }>`
      select 42::int8 as a, '2026-12-10 01:05:00.123456+05'::timestamptz as b, '2026-12-10'::date as c,
             '1.50'::numeric as d, '{"x":[1,2]}'::jsonb as e, '{a,b}'::text[] as f`.execute(db);
    expect(rows[0]).toEqual({ a: 42, b: "2026-12-09T20:05:00.123Z", c: "2026-12-10", d: "1.50", e: { x: [1, 2] }, f: ["a", "b"] });
  });

  it("int8 вне безопасного диапазона — ошибка, а не тихая порча; infinity времени — как есть", () => {
    expect(toSafeNumber("9007199254740991")).toBe(9007199254740991);
    expect(() => toSafeNumber("9007199254740993")).toThrow(/int8/);
    expect(timestamptzToIso("infinity")).toBe("infinity");
  });

  it("json(v): массив пишется как jsonb-массив (без json() pg отправил бы массив Postgres), строка — как JSON-строка", async () => {
    await db.insertInto("bot_settings").values({ chat_id: 901, prefs: json([1, "два", { три: 3 }]) }).execute();
    await db.insertInto("bot_settings").values({ chat_id: 902, prefs: json("строка") }).execute();
    const rows = await db.selectFrom("bot_settings").select("prefs").where("chat_id", "in", [901, 902]).orderBy("chat_id").execute();
    expect(rows.map((r) => r.prefs)).toEqual([[1, "два", { три: 3 }], "строка"]);
    const t = await sql<{ t: string }>`select jsonb_typeof(prefs) as t from bot_settings where chat_id = 901`.execute(db);
    expect(t.rows[0]?.t).toBe("array");
    await db.deleteFrom("bot_settings").where("chat_id", "in", [901, 902]).execute();
  });
});

describe("withTx", () => {
  it("commit: обе записи видны после транзакции", async () => {
    const r = await withTx(db, async (tx) => {
      await tx.insertInto("bot_settings").values({ chat_id: 1, prefs: json({ a: 1 }) }).execute();
      await tx.insertInto("bot_settings").values({ chat_id: 2, prefs: json({ b: 2 }) }).execute();
      return "ok";
    });
    expect(r).toBe("ok");
    expect(await settings()).toEqual([
      { chat_id: 1, prefs: { a: 1 } },
      { chat_id: 2, prefs: { b: 2 } },
    ]);
  });

  it("откат: исключение внутри → ни одной записи, исключение наружу", async () => {
    await expect(
      withTx(db, async (tx) => {
        await tx.insertInto("bot_settings").values({ chat_id: 3, prefs: json({}) }).execute();
        await tx.updateTable("bot_settings").set({ prefs: json({ a: "изменено" }) }).where("chat_id", "=", 1).execute();
        throw new Error("стоп");
      }),
    ).rejects.toThrow("стоп");
    expect(await settings()).toEqual([
      { chat_id: 1, prefs: { a: 1 } },
      { chat_id: 2, prefs: { b: 2 } },
    ]);
  });

  it("откат при ошибке базы (дубль ключа) — первая вставка тоже отменена", async () => {
    await expect(
      withTx(db, async (tx) => {
        await tx.insertInto("bot_settings").values({ chat_id: 4, prefs: json({}) }).execute();
        await tx.insertInto("bot_settings").values({ chat_id: 1, prefs: json({}) }).execute(); // pk занят
      }),
    ).rejects.toThrow();
    expect((await settings()).map((r) => r.chat_id)).toEqual([1, 2]);
  });

  it("вложенный withTx работает во внешней транзакции: откат внешней отменяет и его", async () => {
    await expect(
      withTx(db, async (tx) => {
        await withTx(tx, (inner) => inner.insertInto("bot_settings").values({ chat_id: 5, prefs: json({}) }).execute());
        expect(tx.isTransaction).toBe(true);
        throw new Error("внешняя упала");
      }),
    ).rejects.toThrow("внешняя упала");
    expect((await settings()).map((r) => r.chat_id)).toEqual([1, 2]);
  });

  it("В2: asRole во внешней транзакции снимает роль через set local (не reset): дальше во внешней — прежний пользователь, после commit — роль none", async () => {
    const who = async (x: DbOrTx) =>
      (await sql<{ u: string; s: string }>`select current_user as u, session_user as s`.execute(x)).rows[0]!;
    await withTx(db, async (tx) => {
      const inside = await asRole(tx, "keystore_app", async (t) => (await who(t)).u);
      expect(inside).toBe("keystore_app");
      const after = await who(tx);
      expect(after.u).toBe(after.s);
    });
    const r = await sql<{ role: string }>`select current_setting('role') as role`.execute(db);
    expect(r.rows[0]?.role).toBe("none");
  });

  it("уровень изоляции передаётся в BEGIN", async () => {
    const level = await withTx(
      db,
      async (tx) => (await sql<{ l: string }>`select current_setting('transaction_isolation') as l`.execute(tx)).rows[0]?.l,
      { isolation: "serializable" },
    );
    expect(level).toBe("serializable");
  });

  it("две транзакции параллельно не смешиваются: соединение выдаётся по очереди", async () => {
    const before = pool.acquired;
    const order: string[] = [];
    await Promise.all([
      withTx(db, async (tx) => {
        order.push("A+");
        await tx.insertInto("bot_settings").values({ chat_id: 10, prefs: json({}) }).execute();
        await new Promise((r) => setTimeout(r, 20));
        order.push("A-");
        throw new Error("A откат");
      }).catch(() => undefined),
      withTx(db, async (tx) => {
        order.push("B+");
        await tx.insertInto("bot_settings").values({ chat_id: 11, prefs: json({}) }).execute();
        order.push("B-");
      }),
    ]);
    expect(order).toEqual(["A+", "A-", "B+", "B-"]);
    expect(pool.acquired - before).toBe(2);
    expect((await settings()).map((r) => r.chat_id)).toEqual([1, 2, 11]);
    await db.deleteFrom("bot_settings").execute();
  });
});

describe("пул pg из DATABASE_URL", () => {
  const U = "postgres://postgres.abcdefghij:p%40ss@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";

  it("режим пулера по адресу", () => {
    expect(poolerMode(U)).toBe("transaction");
    expect(poolerMode(U.replace(":6543", ":5432"))).toBe("session");
    expect(poolerMode("postgres://postgres:x@db.abcdefghij.supabase.co:5432/postgres")).toBe("direct");
    expect(poolerMode("postgres://u:p@10.0.0.5:6543/db")).toBe("transaction");
    expect(poolerMode("postgres://u:p@pg.kz1.local/db")).toBe("unknown");
    expect(poolerMode("не адрес")).toBe("unknown");
  });

  it("serverless: маленький пул, короткий простой, sslmode из строки убран, TLS без проверки, если нет CA", () => {
    const c = poolConfig({ url: `${U}?sslmode=require&pgbouncer=true` });
    expect(c).toMatchObject({ max: 3, idleTimeoutMillis: 5_000, connectionTimeoutMillis: 5_000, maxLifetimeSeconds: 60, allowExitOnIdle: true });
    expect(c.ssl).toEqual({ rejectUnauthorized: false });
    expect(c.connectionString).not.toContain("sslmode");
    expect(c.connectionString).toContain("p%40ss"); // пароль не раскодирован и не потерян
  });

  it("DATABASE_CA_CERT → полная проверка; локальная база и sslmode=disable — без TLS; предел пула 1…20", () => {
    expect(poolConfig({ url: U, caCert: "-----BEGIN CERTIFICATE-----\\nAAA\\n-----END CERTIFICATE-----" }).ssl).toEqual({
      ca: "-----BEGIN CERTIFICATE-----\nAAA\n-----END CERTIFICATE-----",
      rejectUnauthorized: true,
    });
    expect(poolConfig({ url: "postgres://postgres:postgres@127.0.0.1:54322/postgres" }).ssl).toBe(false);
    expect(poolConfig({ url: `${U}?sslmode=disable` }).ssl).toBe(false);
    expect(poolConfig({ url: U, poolMax: "50" }).max).toBe(20);
    expect(poolConfig({ url: U, poolMax: "0" }).max).toBe(3);
    expect(() => poolConfig({ url: "mysql://u:p@h/db" })).toThrow(/postgres/);
  });
});

describe("выбор пути области", () => {
  it("нет DATABASE_URL — всегда supabase-js; флаг repo_sql — Kysely; без флага — Kysely только у областей prod: true", () => {
    expect(chooseSqlPath("bot", { configured: false, flagOn: true })).toBe("supabase");
    expect(chooseSqlPath("bot", { configured: true, flagOn: true })).toBe("sql");
    expect(chooseSqlPath("bot", { configured: true, flagOn: false })).toBe(SQL_AREAS.bot.prod ? "sql" : "supabase");
  });

  // В2: все области в проде на Kysely. Исключение — область, которую ещё не проверили на staging (новая область начинает с prod: false):
  // её имя и причина — сюда, иначе тест падает. Случайный prod: false у включённой области тоже ломает тест.
  const NOT_IN_PROD: Readonly<Record<string, string>> = {};
  it("В2: все области prod: true, кроме перечисленных исключений (с причиной)", () => {
    for (const [a, v] of Object.entries(SQL_AREAS)) expect(v.prod, `${a}: prod — ${NOT_IN_PROD[a] ?? "должна быть в проде"}`).toBe(!(a in NOT_IN_PROD));
    for (const a of Object.keys(NOT_IN_PROD)) expect(a in SQL_AREAS, `исключение ${a} — нет такой области`).toBe(true);
  });

  it("В2: области с данными семей — в проде (prod: true)", () => {
    for (const a of ["family", "book", "pipeline", "interview", "voice", "tale", "tree", "decisions", "entities", "api", "payments", "auth", "cabinet", "keys"] as const)
      expect(SQL_AREAS[a].prod, a).toBe(true);
  });
});
