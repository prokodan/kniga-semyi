// А3в: тот же каркас на настоящем драйвере pg и настоящем Postgres — пул, парсеры типов, транзакции на разных
// соединениях. В CI пропускается (базы нет); локально или на стенде kz1:
//   SQL_TEST_DATABASE_URL=postgres://postgres@127.0.0.1:5432/<пустая база с миграциями> npx vitest run lib/db/sql/pg.test.ts
// Тест пишет и удаляет только строки bot_settings с chat_id 7000…7099. Прод-базу сюда не подставлять.
import { sql } from "kysely";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { SqlBotStore } from "@/lib/db/bot/sql";
import { DEFAULT_PREFS } from "@/lib/bot/notify";

vi.mock("server-only", () => ({}));

const URL_ = process.env.SQL_TEST_DATABASE_URL;

describe.skipIf(!URL_)("lib/db/sql на pg + Postgres", () => {
  let m: typeof import("./index");
  const ids = sql`chat_id between 7000 and 7099`;

  beforeAll(async () => {
    process.env.DATABASE_URL = URL_;
    m = await import("./index");
    await sql`delete from bot_settings where ${ids}`.execute(m.getSql()!);
  });
  afterAll(async () => {
    const db = m.getSql()!;
    await sql`delete from bot_settings where ${ids}`.execute(db);
    await db.destroy();
    delete process.env.DATABASE_URL;
  });

  it("типы — как в PGlite и как отдавал supabase-js", async () => {
    const { rows } = await sql<Record<string, unknown>>`
      select 42::int8 as a, '2026-12-10 01:05:00.123456+05'::timestamptz as b, '2026-12-10'::date as c,
             '1.50'::numeric as d, '{"x":[1,2]}'::jsonb as e, '{a,b}'::text[] as f`.execute(m.getSql()!);
    expect(rows[0]).toEqual({ a: 42, b: "2026-12-09T20:05:00.123Z", c: "2026-12-10", d: "1.50", e: { x: [1, 2] }, f: ["a", "b"] });
  });

  it("транзакция: commit и откат; параллельная транзакция на другом соединении не видит незакоммиченное", async () => {
    const db = m.getSql()!;
    let seenInside: number | undefined;
    await expect(
      m.withTx(db, async (tx) => {
        await tx.insertInto("bot_settings").values({ chat_id: 7001, prefs: m.json({ a: 1 }) }).execute();
        const other = await db.selectFrom("bot_settings").select("chat_id").where("chat_id", "=", 7001).execute(); // другое соединение
        seenInside = other.length;
        throw new Error("откат");
      }),
    ).rejects.toThrow("откат");
    expect(seenInside).toBe(0);
    expect(await db.selectFrom("bot_settings").select("chat_id").where("chat_id", "=", 7001).execute()).toEqual([]);
    await m.withTx(db, (tx) => tx.insertInto("bot_settings").values({ chat_id: 7002, prefs: m.json([1, 2]) }).execute());
    const r = await db.selectFrom("bot_settings").select("prefs").where("chat_id", "=", 7002).executeTakeFirst();
    expect(r?.prefs).toEqual([1, 2]);
  });

  it("пилот: SqlBotStore на pg", async () => {
    const s = new SqlBotStore(m.getSql()!);
    await s.savePrefs("7003", { ...DEFAULT_PREFS, digest: false });
    expect((await s.getPrefs("7003")).digest).toBe(false);
  });
});
