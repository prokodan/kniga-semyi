// А3-8: область ai — контрактный тест AiStore «память = Kysely (PGlite)»: маршруты, настройки провайдеров, квоты, расход,
// «остывание», запись ai_usage с запасными путями до migrate, кэш (срок, семья, файлы картинок). Отдельно — выбор адаптера.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES } from "@/lib/ai/config";
import { aiConfigFingerprint } from "@/lib/ai/config-fingerprint";
import { MemoryStore, type AiStore, type UsageRow } from "@/lib/ai/store";
import { json, type Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { MemoryObjectStore } from "../storage/memory";
import { aiConfigRowsSql, aiConfigRowsSupabase } from "./config-rows";
import { SqlAiStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
const files = new MemoryObjectStore();

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const HOUR = 3_600_000;
const T0 = Date.parse("2026-12-10T10:00:00.000Z");
const iso = (ms: number) => new Date(ms).toISOString();
const row = (o: Partial<UsageRow> = {}): UsageRow => ({ step: "edit", provider: "gemini", model: "gemini-2.5-flash", status: "ok", cost_usd: 0.01, created_at: iso(T0), ...o });

type Harness = { s: AiStore; setRoute(step: "edit", providers: unknown[], o?: { pinned?: string | null; timeout?: number; enabled?: boolean }): Promise<void>; setProvider(p: "gemini", v: { budget?: number | null; paid?: boolean }): Promise<void> };

async function clearAi() {
  for (const t of ["ai_usage", "ai_cache", "ai_routes", "ai_providers"] as const) await db.deleteFrom(t).execute();
}

function contract(name: string, make: (env?: "prod" | "staging") => Promise<Harness>) {
  describe(`AiStore: ${name}`, () => {
    it("маршрут и настройки провайдера: нет записи — по умолчанию; есть — как записано, бюджет числом", async () => {
      const h = await make();
      expect(await h.s.getRoute("edit")).toEqual(DEFAULT_ROUTES.edit);
      expect(await h.s.getProviderSettings("gemini")).toEqual(DEFAULT_PROVIDERS.gemini);
      const providers = [{ provider: "openai", model: "gpt-x", daily_limit: 10, threshold: 0.8 }];
      await h.setRoute("edit", providers, { pinned: "openai", timeout: 5000, enabled: false });
      expect(await h.s.getRoute("edit")).toEqual({ step: "edit", providers, pinned_provider: "openai", timeout_ms: 5000, enabled: false });
      await h.setProvider("gemini", { budget: 12.5, paid: true });
      expect(await h.s.getProviderSettings("gemini")).toMatchObject({ provider: "gemini", paid: true, daily_budget_usd: 12.5, monthly_budget_usd: null });
    });

    it("квота: countCalls считает ok и error модели с момента since; spend — сумма $ провайдера; cache_hit и чужие модели не в счёте", async () => {
      const h = await make();
      for (const r of [row({ cost_usd: 0.5 }), row({ status: "error", cost_usd: 0 }), row({ status: "cache_hit", cost_usd: 0 }), row({ model: "other", cost_usd: 0.25 }), row({ created_at: iso(T0 - 2 * HOUR), cost_usd: 4 })])
        await h.s.recordUsage(r);
      const since = new Date(T0 - HOUR);
      expect(await h.s.countCalls("gemini", "gemini-2.5-flash", since)).toBe(2);
      expect(await h.s.spend("gemini", since)).toBeCloseTo(0.75, 6);
      expect(await h.s.spend("gemini", new Date(T0 - 3 * HOUR))).toBeCloseTo(4.75, 6);
      expect(await h.s.spend("openai", since)).toBe(0);
    });

    it("«остывание»: неудача 429 / таймаут за период; другие статусы — нет; свои статусы передаются списком", async () => {
      const h = await make();
      await h.s.recordUsage(row({ status: "error" }));
      expect(await h.s.hadFailureSince("gemini", "gemini-2.5-flash", new Date(T0 - HOUR))).toBe(false);
      await h.s.recordUsage(row({ status: "rate_limited" }));
      expect(await h.s.hadFailureSince("gemini", "gemini-2.5-flash", new Date(T0 - HOUR))).toBe(true);
      expect(await h.s.hadFailureSince("gemini", "gemini-2.5-flash", new Date(T0 + HOUR))).toBe(false);
      expect(await h.s.hadFailureSince("gemini", "gemini-2.5-flash", new Date(T0 - HOUR), ["error"])).toBe(true);
    });

    it("окружения: прод не учитывает строки staging (они только для отчёта); у превью всё своё", async () => {
      const prod = await make();
      await prod.s.recordUsage(row({ cost_usd: 1 }));
      await prod.s.recordUsage(row({ cost_usd: 2, env: "staging" }));
      expect(await prod.s.spend("gemini", new Date(T0 - HOUR))).toBeCloseTo(1, 6);
      expect(await prod.s.countCalls("gemini", "gemini-2.5-flash", new Date(T0 - HOUR))).toBe(1);
      const preview = await make("staging");
      await preview.s.recordUsage(row({ cost_usd: 4 }));
      await preview.s.recordUsage(row({ cost_usd: 8, env: "prod" }));
      expect(await preview.s.spend("gemini", new Date(T0 - HOUR))).toBeGreaterThanOrEqual(4);
    });

    it("кэш: нет — null; запись и чтение; срок истёк — как будто нет; запись без семьи срок не снимает", async () => {
      const h = await make();
      expect(await h.s.cacheGet("h1")).toBeNull();
      await h.s.cacheSet("h1", "edit", "gemini", "m", { text: "ответ" });
      expect(await h.s.cacheGet("h1")).toEqual({ text: "ответ" });
      const fam = await db.insertInto("families").values({ name: "Тест кэша" }).returning("id").executeTakeFirstOrThrow();
      await h.s.cacheSet("h2", "edit", "gemini", "m", { n: 1 }, { familyId: fam.id, expiresAt: new Date(Date.now() - 1000) });
      expect(await h.s.cacheGet("h2")).toBeNull();
      await h.s.cacheSet("h2", "edit", "gemini", "m", { n: 2 }); // без семьи — срок остаётся
      expect(await h.s.cacheGet("h2")).toBeNull();
      await h.s.cacheSet("h3", "edit", "gemini", "m", { n: 3 }, { familyId: fam.id, expiresAt: new Date(Date.now() + HOUR) });
      expect(await h.s.cacheGet("h3")).toEqual({ n: 3 });
    });
  });
}

async function memoryHarness(env?: "prod" | "staging"): Promise<Harness> {
  const s = new MemoryStore();
  s.env = env;
  return {
    s,
    async setRoute(step, providers, o = {}) {
      s.routes[step] = { step, providers: providers as never, pinned_provider: (o.pinned ?? null) as never, timeout_ms: o.timeout ?? 20000, enabled: o.enabled ?? true };
    },
    async setProvider(p, v) {
      s.providers[p] = { ...DEFAULT_PROVIDERS[p], paid: v.paid ?? false, daily_budget_usd: v.budget ?? null };
    },
  };
}

async function sqlHarness(env?: "prod" | "staging"): Promise<Harness> {
  await clearAi();
  return {
    s: new SqlAiStore(db, env, () => files),
    async setRoute(step, providers, o = {}) {
      await db
        .insertInto("ai_routes")
        .values({ step, providers: json(providers), pinned_provider: o.pinned ?? null, timeout_ms: o.timeout ?? 20000, enabled: o.enabled ?? true })
        .execute();
    },
    async setProvider(p, v) {
      await db.insertInto("ai_providers").values({ provider: p, paid: v.paid ?? false, daily_budget_usd: v.budget ?? null }).execute();
    },
  };
}

contract("память", memoryHarness);
contract("Kysely (PGlite)", sqlHarness);

describe("SqlAiStore: особенности пути SQL", () => {
  beforeEach(clearAi);

  it("расход считается суммой в базе: больше 1000 строк (предел PostgREST) не обрезается; numeric → число", async () => {
    const s = new SqlAiStore(db, undefined, () => files);
    await pg.exec(`insert into ai_usage (step, provider, model, status, cost_usd, created_at)
      select 'edit', 'gemini', 'm', 'ok', 0.01, '${iso(T0)}' from generate_series(1, 1500)`);
    expect(await s.spend("gemini", new Date(T0 - HOUR))).toBeCloseTo(15, 6);
    expect(await s.countCalls("gemini", "m", new Date(T0 - HOUR))).toBe(1500);
  });

  it("recordUsage: семьи нет (внешний ключ) — строка пишется без неё; env и family_id по умолчанию", async () => {
    const preview = new SqlAiStore(db, "staging", () => files);
    await preview.recordUsage(row({ family_id: randomUUID(), cost_usd: 0.3 }));
    const r = await db.selectFrom("ai_usage").select(["env", "family_id", "cost_usd", "step"]).executeTakeFirstOrThrow();
    expect(r).toMatchObject({ env: "staging", family_id: null, step: "edit" });
    expect(Number(r.cost_usd)).toBeCloseTo(0.3, 6);
  });

  it("recordUsage: сбой записи не бросает — только лог (расход не должен ронять шаг)", async () => {
    const s = new SqlAiStore(db, undefined, () => files);
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    await s.recordUsage({ ...row(), step: undefined as never }); // обязательное поле пустое → ошибка базы, но не исключение
    expect(err).toHaveBeenCalledWith("[ai] не удалось записать ai_usage:", expect.any(String));
    err.mockRestore();
    expect(await db.selectFrom("ai_usage").select("id").execute()).toEqual([]);
  });

  it("getRoute / getProviderSettings: нет таблицы (до migrate) — по умолчанию, как у supabase-js", async () => {
    const broken = new SqlAiStore({ selectFrom: () => { throw new Error("relation \"ai_routes\" does not exist"); } } as never, undefined, () => files);
    expect(await broken.getRoute("edit")).toEqual(DEFAULT_ROUTES.edit);
    expect(await broken.getProviderSettings("gemini")).toEqual(DEFAULT_PROVIDERS.gemini);
  });

  it("кэш картинки: base64 уходит в хранилище, в строке — ссылка; чтение собирает ответ; файл убран — промах", async () => {
    const s = new SqlAiStore(db, undefined, () => files);
    const png = Buffer.from("PNGDATA").toString("base64");
    await s.cacheSet("img1", "illustrate", "openai", "m", { imageBase64: png, mimeType: "image/png", prompt: "p" });
    const stored = await db.selectFrom("ai_cache").select("output").where("input_hash", "=", "img1").executeTakeFirstOrThrow();
    expect(JSON.stringify(stored.output)).not.toContain(png);
    expect(stored.output).toMatchObject({ _file: { bucket: "illustrations", mimeType: "image/png" } });
    expect(await s.cacheGet("img1")).toMatchObject({ imageBase64: png, mimeType: "image/png", prompt: "p" });
    const ref = (stored.output as { _file: { bucket: string; path: string } })._file;
    await files.delete(ref.bucket, [ref.path]);
    expect(await s.cacheGet("img1")).toBeNull();
  });

  it("кэш: запись выше — jsonb-объект, повтор той же строки обновляет, а не дублирует", async () => {
    const s = new SqlAiStore(db, undefined, () => files);
    await s.cacheSet("dup", "edit", "gemini", "m", { a: 1 });
    await s.cacheSet("dup", "edit", "gemini", "m", { a: 2 });
    const rows = await db.selectFrom("ai_cache").select("output").where("input_hash", "=", "dup").execute();
    expect(rows).toEqual([{ output: { a: 2 } }]);
  });
});

describe("aiStoreFor(): выбор адаптера", () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.resetModules();
  });

  async function pick(env: Record<string, string | undefined>) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    return m.aiStoreFor({} as never).constructor.name;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_ })).toBe("SqlAiStore");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBe("SupabaseStore");
  });

  it("В1: Production и e2e «как в проде» (ai: prod true) — Kysely с DATABASE_URL, без него — supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_ })).toBe("SqlAiStore");
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_ })).toBe("SqlAiStore");
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_ })).toBe("SqlAiStore");
    expect(await pick({ VERCEL_ENV: "production" })).toBe("SupabaseStore");
  });
});

describe("aiConfigRows: строки настроек ИИ для отпечатка в /api/health (А3-9)", () => {
  beforeEach(async () => {
    await clearAi();
    await db.insertInto("ai_routes").values({ step: "edit", providers: json([{ provider: "gemini", model: "gemini-3.6-flash" }]), pinned_provider: null, timeout_ms: 60000, enabled: true }).execute();
    await db.insertInto("ai_routes").values({ step: "translate", providers: json([{ provider: "openai", model: "gpt-x" }]), pinned_provider: "openai", timeout_ms: 90000, enabled: false }).execute();
    await db.insertInto("ai_providers").values({ provider: "gemini", enabled: true, paid: true, cooldown_minutes: 15 }).execute();
    await db.insertInto("ai_providers").values({ provider: "openai", enabled: true, paid: false, cooldown_minutes: 30 }).execute();
  });

  /** Клиент supabase-js «как PostgREST»: select колонок из тех же таблиц PGlite. */
  const client = (fail?: "ai_routes" | "ai_providers") =>
    ({
      from: (table: "ai_routes" | "ai_providers") => ({
        select: async (cols: string) => {
          if (fail === table) return { data: null, error: { code: "42P01", message: "нет таблицы" } };
          const names = cols.split(",").map((c) => c.trim());
          const r = await pg.query(`select ${names.join(", ")} from ${table}`);
          return { data: r.rows, error: null };
        },
      }),
    }) as never;

  it("Kysely и supabase-js отдают те же строки: одинаковый отпечаток; в нём маршруты и провайдеры без бюджетов", async () => {
    const a = await aiConfigRowsSql(db);
    const b = await aiConfigRowsSupabase(client());
    expect(a).not.toBeNull();
    expect(a!.routes.length).toBeGreaterThan(0);
    expect(a!.providers.length).toBeGreaterThan(0);
    expect(aiConfigFingerprint(a!.routes, a!.providers)).toBe(aiConfigFingerprint(b!.routes, b!.providers));
    expect(Object.keys(a!.providers[0]!).sort()).toEqual(["cooldown_minutes", "enabled", "paid", "provider"]);
    expect(Object.keys(a!.routes[0]!).sort()).toEqual(["enabled", "pinned_provider", "providers", "step", "timeout_ms"]);
  });

  it("правка маршрута меняет отпечаток на обоих путях одинаково", async () => {
    const before = await aiConfigRowsSql(db);
    await db.updateTable("ai_routes").set({ timeout_ms: 12345 }).where("step", "=", before!.routes[0]!.step).execute();
    const a = await aiConfigRowsSql(db);
    const b = await aiConfigRowsSupabase(client());
    expect(aiConfigFingerprint(a!.routes, a!.providers)).not.toBe(aiConfigFingerprint(before!.routes, before!.providers));
    expect(aiConfigFingerprint(a!.routes, a!.providers)).toBe(aiConfigFingerprint(b!.routes, b!.providers));
    await db.updateTable("ai_routes").set({ timeout_ms: before!.routes[0]!.timeout_ms as number }).where("step", "=", before!.routes[0]!.step).execute();
  });

  it("ошибка чтения любой таблицы — null (отпечатка нет, как раньше)", async () => {
    expect(await aiConfigRowsSupabase(client("ai_routes"))).toBeNull();
    expect(await aiConfigRowsSupabase(client("ai_providers"))).toBeNull();
    await db.schema.alterTable("ai_providers").renameTo("ai_providers_x").execute();
    try {
      expect(await aiConfigRowsSql(db)).toBeNull();
    } finally {
      await db.schema.alterTable("ai_providers_x").renameTo("ai_providers").execute();
    }
  });
});
