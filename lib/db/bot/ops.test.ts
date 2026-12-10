// А3-8: область botops — данные бота (ops) на Kysely в PGlite: те же числа, что давал supabase-js путь, через createOps
// (логика минут / тревог — прежняя). Принцип приватности №1: наружу только числа и время. Функции bot_digest_stats /
// bot_limits / cron_kick_status — через помощник lib/db/sql/fn. Отдельно — выбор адаптера. Прежний путь покрывают
// lib/bot/privacy.test.ts и lib/bot/pulse.test.ts (createOps на клиенте supabase-js).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createOps } from "@/lib/bot/ops";
import { callJsonFunction } from "../sql/fn";
import type { Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { SqlOpsData } from "./ops-sql";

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

const NOW = new Date("2026-12-10T10:00:00.000Z");
const ago = (min: number) => new Date(NOW.getTime() - min * 60_000).toISOString();
const ops = (o: { aiEnv?: string } = {}) => createOps({} as never, null, { ...o, data: new SqlOpsData(db) });

async function reset() {
  for (const t of ["chapter_refresh", "stories", "storytellers", "ai_usage", "families"] as const) await db.deleteFrom(t).execute();
}
async function family(o: { source?: "family" | "kiosk"; demo?: boolean; at?: string } = {}) {
  const f = await db
    .insertInto("families")
    .values({ name: "Семья-тест", source: o.source ?? "family", is_demo: o.demo ?? false, ...(o.at ? { created_at: o.at } : {}) })
    .returning("id")
    .executeTakeFirstOrThrow();
  return f.id;
}
async function story(familyId: string, status: string, updatedAt: string) {
  const st = await db.insertInto("storytellers").values({ family_id: familyId, name: "Рассказчик-тест" }).returning("id").executeTakeFirstOrThrow();
  await db.insertInto("stories").values({ family_id: familyId, storyteller_id: st.id, status: status as never, updated_at: updatedAt }).execute();
  return st.id;
}
const usage = (o: { provider?: string; status?: string; cost: number; at: string; step?: string; env?: string }) =>
  db.insertInto("ai_usage").values({ step: o.step ?? "edit", provider: o.provider ?? "gemini", model: "m", status: o.status ?? "ok", cost_usd: o.cost, created_at: o.at, ...(o.env ? { env: o.env } : {}) }).execute();

describe("SqlOpsData через createOps", () => {
  beforeEach(reset);

  it("семьи: демо-счётчик, новые не демо по источнику (пустой источник и демо не в счёте)", async () => {
    await family({ demo: true });
    await family({ demo: true });
    await family({ source: "family", at: ago(30) });
    await family({ source: "family", at: ago(20) });
    await family({ source: "kiosk", at: ago(10) });
    await family({ source: "kiosk", at: ago(60 * 48) }); // старше окна
    const o = ops();
    expect(await o.demoCount!()).toBe(2);
    expect(await o.newFamilies!(ago(60))).toEqual({ family: 2, kiosk: 1 });
    expect(await o.newFamilies!(ago(1))).toEqual({});
  });

  it("очередь: зависшие (>15 мин, в обработке), failed за час, пересборка >20 мин — счётчики и возраст в минутах", async () => {
    const f = await family();
    await story(f, "transcribing", ago(40)); // зависла
    await story(f, "editing", ago(95)); // зависла, самая старая
    await story(f, "editing", ago(5)); // ещё в пределах нормы
    await story(f, "ready", ago(500)); // готова — не в счёте
    await story(f, "failed", ago(30)); // failed за час
    await story(f, "failed", ago(300)); // старый failed — вне окна
    const st = await story(f, "ready", ago(1));
    await db.insertInto("chapter_refresh").values({ family_id: f, storyteller_id: st, block: "childhood", first_marked_at: ago(45) }).execute();
    await db.insertInto("chapter_refresh").values({ family_id: f, storyteller_id: st, block: "war", first_marked_at: ago(5) }).execute();
    const q = await ops().queue!(NOW);
    expect(q).toEqual({ stuck: { count: 2, oldestMin: 95 }, failed: 1, refresh: { count: 1, oldestMin: 45 } });
  });

  it("очередь пуста: нули и oldestMin = null", async () => {
    expect(await ops().queue!(NOW)).toEqual({ stuck: { count: 0, oldestMin: null }, failed: 0, refresh: { count: 0, oldestMin: null } });
  });

  it("ИИ за час: вызовы без cache_hit, неудачные, расход; окружение — только своё; расходы — шаг, $, время, env", async () => {
    await usage({ cost: 0.5, at: ago(10) });
    await usage({ cost: 0.25, status: "error", at: ago(20) });
    await usage({ cost: 0, status: "cache_hit", at: ago(30) });
    await usage({ cost: 1, status: "rate_limited", at: ago(40), env: "staging" });
    await usage({ cost: 9, at: ago(120) }); // вне часа
    const all = await ops().aiHour!(NOW);
    expect(all).toEqual({ calls: 3, failed: 2, costUsd: 1.75 });
    expect(await ops({ aiEnv: "prod" }).aiHour!(NOW)).toEqual({ calls: 2, failed: 1, costUsd: 0.75 });
    const rows = await ops().costRows!(ago(60));
    expect(rows).toHaveLength(3);
    expect(rows!.every((r) => typeof r.cost === "number" && typeof r.at === "string")).toBe(true);
    expect(rows!.find((r) => r.cost === 1)).toMatchObject({ step: "edit", env: "staging" });
    expect(rows!.find((r) => r.cost === 0.5)!.env).toBe("prod");
  });

  it("расход провайдера: все окружения вместе, строки без $ не считаются; больше 1000 строк не обрезается", async () => {
    await usage({ provider: "openai", cost: 1.5, at: ago(10) });
    await usage({ provider: "openai", cost: 2, at: ago(20), env: "staging" });
    await usage({ provider: "openai", cost: 0, at: ago(20) });
    await usage({ provider: "gemini", cost: 7, at: ago(20) });
    await usage({ provider: "openai", cost: 5, at: ago(500) });
    expect(await ops().spendSince!("openai", ago(60))).toBeCloseTo(3.5, 6);
    expect(await ops().spendSince!("none", ago(60))).toBe(0);
    await pg.exec(`insert into ai_usage (step, provider, model, status, cost_usd, created_at)
      select 'edit', 'big', 'm', 'ok', 0.01, '${ago(5)}' from generate_series(1, 2500)`);
    expect(await ops().spendSince!("big", ago(60))).toBeCloseTo(25, 6);
  });

  it("функции: сводка bot_digest_stats — объект с числами; cron_kick_status — объект; bot_limits — размеры в байтах", async () => {
    const o = ops();
    const stats = await o.stats();
    expect(stats).toMatchObject({ env_column: true });
    expect(stats).toHaveProperty("ai");
    const kick = await o.kickStatus!();
    expect(kick).toMatchObject({ pg_cron: false });
    const lim = await o.limits!();
    expect(lim).toMatchObject({ dbBytes: expect.any(Number), storageBytes: 0 });
    expect((lim as { dbBytes: number }).dbBytes).toBeGreaterThan(0);
  });

  it("limits: функции нет (42883) — { missing: true }; другой сбой — null; kickStatus без функции — undefined", async () => {
    await pg.exec("alter function public.bot_limits() rename to bot_limits_off; alter function public.cron_kick_status() rename to cron_kick_status_off");
    try {
      expect(await ops().limits!()).toEqual({ missing: true });
      expect(await ops().kickStatus!()).toBeUndefined();
    } finally {
      await pg.exec("alter function public.bot_limits_off() rename to bot_limits; alter function public.cron_kick_status_off() rename to cron_kick_status");
    }
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const broken = new SqlOpsData({ selectFrom: () => { throw Object.assign(new Error("timeout"), { code: "57014" }); } } as never);
    expect(await broken.spendSince("x", ago(1))).toBeNull();
    expect(await broken.aiUsageSince(ago(1))).toBeNull();
    expect(await broken.costRows(ago(1))).toBeNull();
    expect(await broken.demoCount()).toBeNull();
    expect(await broken.newFamilies(ago(1))).toBeNull();
    expect(await broken.queue(ago(1), ago(1), ago(1))).toEqual({ stuck: null, failed: null, refresh: null });
    err.mockRestore();
  });

  it("callJsonFunction: только перечисленные функции", async () => {
    await expect(callJsonFunction(db, "drop_everything" as never)).rejects.toThrow(/не разрешена/);
  });

  it("без базы (data = null) — как раньше: null / пустая очередь", async () => {
    const o = createOps(null, null, { data: null });
    expect(await o.stats()).toBeNull();
    expect(await o.queue!(NOW)).toEqual({ stuck: null, failed: null, refresh: null });
    expect(await o.limits!()).toBeNull();
    expect(await o.kickStatus!()).toBeUndefined();
  });
});

describe("botOpsData(): выбор адаптера", () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.resetModules();
  });

  async function pick(env: Record<string, string | undefined>, withDb: boolean) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    return m.botOpsData(withDb ? ({} as never) : null)?.constructor.name ?? null;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_ }, true)).toBe("SqlOpsData");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" }, true)).toBe("SupabaseOpsData");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" }, false)).toBeNull();
  });

  it("Production (область botops: prod false) и e2e «как в проде» — supabase-js, даже с DATABASE_URL", async () => {
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_ }, true)).toBe("SupabaseOpsData");
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_ }, true)).toBe("SupabaseOpsData");
  });
});
