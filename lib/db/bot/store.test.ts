// А3в, пилот: один контрактный тест BotStore на память и на Kysely (PGlite, все миграции) — путь SQL ведёт себя так же,
// как прежний. Плюс выбор адаптера: флаг repo_sql и DATABASE_URL → Kysely; иначе supabase-js; без базы → null.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PREFS } from "@/lib/bot/notify";
import { MemoryBotStore, type BotStore } from "@/lib/bot/store";
import { withTx, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlBotStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

function contract(name: string, make: () => Promise<BotStore>) {
  describe(`BotStore: ${name}`, () => {
    let s: BotStore;
    beforeEach(async () => {
      s = await make();
    });

    it("участники: нет → null; upsert создаёт и обновляет (без дублей); список", async () => {
      expect(await s.getUser(111)).toBeNull();
      await s.upsertUser({ tg_id: 111, name: "Данил", github_login: null, role: "danil" });
      await s.upsertUser({ tg_id: 222, name: "Влад", github_login: "vlad", role: "vlad" });
      await s.upsertUser({ tg_id: 111, name: "Данил П.", github_login: "prokodan", role: "danil" });
      expect(await s.getUser(111)).toEqual({ tg_id: 111, name: "Данил П.", github_login: "prokodan", role: "danil" });
      const all = (await s.listUsers()).sort((a, b) => a.tg_id - b.tg_id);
      expect(all).toEqual([
        { tg_id: 111, name: "Данил П.", github_login: "prokodan", role: "danil" },
        { tg_id: 222, name: "Влад", github_login: "vlad", role: "vlad" },
      ]);
    });

    it("настройки чата: по умолчанию DEFAULT_PREFS, сохранение и перезапись; chat_id строкой «-100…»", async () => {
      const chat = "-1001234567890";
      expect(await s.getPrefs(chat)).toEqual(DEFAULT_PREFS);
      await s.savePrefs(chat, { ...DEFAULT_PREFS, digest: false });
      expect((await s.getPrefs(chat)).digest).toBe(false);
      await s.savePrefs(chat, { ...DEFAULT_PREFS, digest: true });
      expect(await s.getPrefs(chat)).toEqual({ ...DEFAULT_PREFS, digest: true });
    });

    it("служебные строки: сводка, баланс, тревоги, раннер — независимы друг от друга", async () => {
      expect(await s.getLastDigest()).toBeNull();
      expect(await s.getBalances()).toEqual({});
      expect(await s.getAlertState()).toEqual({});
      expect(await s.getRunnerState()).toEqual({});
      expect(await s.getTrends()).toEqual({});
      await s.saveLastDigest({ html: "<b>сводка</b>", at: "2026-12-10T04:00:00.000Z" });
      await s.saveBalances({ gemini: { usd: 12.5, at: "2026-12-09T10:00:00.000Z" } });
      const alerts = { health: { text: "🔴 health", since: "2026-12-10T00:00:00.000Z", sentAt: "2026-12-10T00:01:00.000Z", critical: true } };
      await s.saveAlertState(alerts);
      const runner = { watch: { HEAVY_RUNNER: { offlineSince: "2026-12-10T00:00:00.000Z" } }, rerun: { "123": "2026-12-10T00:05:00.000Z" } };
      await s.saveRunnerState(runner);
      const trends = { refreshClosed: [{ at: "2026-12-10T00:00:00.000Z", total: 4 }] };
      await s.saveTrends(trends);
      expect(await s.getTrends()).toEqual(trends);
      expect(await s.getLastDigest()).toEqual({ html: "<b>сводка</b>", at: "2026-12-10T04:00:00.000Z" });
      expect(await s.getBalances()).toEqual({ gemini: { usd: 12.5, at: "2026-12-09T10:00:00.000Z" } });
      expect(await s.getAlertState()).toEqual(alerts);
      expect(await s.getRunnerState()).toEqual(runner);
      await s.saveAlertState({});
      expect(await s.getAlertState()).toEqual({});
      expect(await s.getRunnerState()).toEqual(runner);
    });

  });
}

contract("память", async () => new MemoryBotStore());
contract("Kysely (PGlite)", async () => {
  await db.deleteFrom("bot_settings").execute();
  await db.deleteFrom("bot_users").execute();
  return new SqlBotStore(db);
});

describe("SqlBotStore: особенности пути SQL", () => {
  beforeEach(async () => {
    await db.deleteFrom("bot_settings").execute();
    await db.deleteFrom("bot_users").execute();
  });

  it("неполная сводка (нет html или at) — null, как в SupabaseBotStore", async () => {
    const s = new SqlBotStore(db);
    await s.saveLastDigest({ html: "", at: "2026-12-10T04:00:00.000Z" });
    expect(await s.getLastDigest()).toBeNull();
  });

  it("prefs лежит в jsonb объектом, updated_at обновляется", async () => {
    const s = new SqlBotStore(db);
    await s.savePrefs("-1", { ...DEFAULT_PREFS, digest: false });
    const a = await db.selectFrom("bot_settings").select(["prefs", "updated_at"]).where("chat_id", "=", -1).executeTakeFirstOrThrow();
    expect(a.prefs).toMatchObject({ digest: false });
    expect(a.updated_at).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });

  it("работает внутри чужой транзакции: откат отменяет и запись хранилища", async () => {
    await expect(
      withTx(db, async (tx) => {
        await new SqlBotStore(tx).saveBalances({ openai: { usd: 1, at: "2026-12-10T00:00:00.000Z" } });
        throw new Error("откат");
      }),
    ).rejects.toThrow("откат");
    expect(await new SqlBotStore(db).getBalances()).toEqual({});
  });

  it("ошибки — с именем таблицы; chat_id не число — ошибка (как PostgREST)", async () => {
    const s = new SqlBotStore(db);
    await expect(s.getPrefs("@channel")).rejects.toThrow(/^bot_settings: /);
    // роль вне check-ограничения таблицы
    await expect(s.upsertUser({ tg_id: 1, name: "x", github_login: null, role: "admin" as never })).rejects.toThrow(/^bot_users: /);
  });
});

describe("botStore(): выбор адаптера", () => {
  const saved = { ...process.env };
  afterEach(() => {
    process.env = { ...saved };
    vi.resetModules();
  });

  async function pick(env: Record<string, string | undefined>) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    const s = m.botStore();
    return s ? s.constructor.name : null;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы вовсе → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe("SqlBotStore");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe("SupabaseBotStore");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
  });

  it("В1: Production (bot: prod true) + DATABASE_URL → Kysely без repo_sql в FLAGS_ON; без DATABASE_URL → supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe("SqlBotStore");
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe("SqlBotStore");
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe("SupabaseBotStore");
  });

  it("e2e «как в проде» (FLAGS_ON=none) с DATABASE_URL — Kysely (prod: true), без — supabase-js", async () => {
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toBe("SqlBotStore");
    expect(await pick({ FLAGS_ON: "none", ...SB })).toBe("SupabaseBotStore");
  });
});
