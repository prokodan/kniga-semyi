// А3-9: область analytics — метрики продукта, стоимость книг и событие product_track на Kysely (PGlite, все миграции) и на supabase-js
// (клиент-«обёртка» над теми же SQL-функциями): оба адаптера отдают одно и то же, как раньше. Принцип приватности №1: в ответе
// только числа, ни id семей, ни имён. Выбор адаптера — lib/db/sql/areas-a36.test.ts.
import { PGlite } from "@electric-sql/pglite";
import type { PGlite as Pg } from "@electric-sql/pglite";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { normalizeMetrics } from "@/lib/analytics/metrics";
import type { Window } from "@/lib/analytics/periods";
import type { AnalyticsRepo } from "@/lib/analytics/repo";
import type { Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { SqlAnalyticsRepo } from "./sql";
import { SupabaseAnalyticsRepo } from "./supabase";

vi.mock("server-only", () => ({}));

const NOW = new Date("2026-12-07T06:00:00Z"); // 11:00 Алматы
const W: Window = { from: new Date("2026-11-30T19:00:00Z"), to: new Date("2026-12-07T19:00:00Z") }; // 01.12–07.12 по Алматы
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const F1 = id(1);
const DEMO = id(9);

let pg: Pg;
let db: Db;

/** Клиент supabase-js «как PostgREST»: rpc → те же SQL-функции в PGlite; ошибка — { code }. */
function fakeClient(pgl: Pg, calls: string[] = []): SupabaseClient {
  return {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push(fn);
      const names = Object.keys(args);
      try {
        const r = await pgl.query<{ v: unknown }>(`select public.${fn}(${names.map((n, i) => `$${i + 1}`).join(", ")}) as v`, names.map((n) => (n === "p_props" ? JSON.stringify(args[n]) : args[n])));
        return { data: r.rows[0]?.v ?? null, error: null };
      } catch (e) {
        // функции нет → у PostgREST PGRST202
        return { data: null, error: { code: /does not exist/.test((e as Error).message) ? "PGRST202" : "XX000", message: (e as Error).message } };
      }
    },
  } as unknown as SupabaseClient;
}

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  // F1 — обычная семья: рассказчик, две готовые истории (вторая — уточнение), глава, книга, расход ИИ; DEMO — демо с «всем сразу»
  const fam = (fid: string, at: string, demo: boolean) =>
    pg.query("insert into families (id, name, access_token, source, created_at, is_demo) values ($1, 'Имя Семьи', $2, 'family', $3, $4)", [fid, `tok-${fid}`, at, demo]);
  await fam(F1, "2026-12-01T05:00:00Z", false);
  await fam(DEMO, "2026-12-02T05:00:00Z", true);
  await pg.query("insert into storytellers (id, family_id, name) values ($1, $2, 'Рассказчик'), ($3, $4, 'Демо')", [id(11), F1, id(19), DEMO]);
  const story = (sid: string, fid: string, tid: string, parent: string | null, at: string) =>
    pg.query(
      "insert into stories (id, family_id, storyteller_id, question_id, block, status, duration_sec, created_at, updated_at, parent_story_id) values ($1, $2, $3, 'roots-01', 'roots', 'ready', 120, $4, $4, $5)",
      [sid, fid, tid, at, parent],
    );
  await story(id(101), F1, id(11), null, "2026-12-01T06:00:00Z");
  await story(id(102), F1, id(11), id(101), "2026-12-01T06:10:00Z");
  await story(id(109), DEMO, id(19), null, "2026-12-02T06:00:00Z");
  await pg.query("insert into book_chapters (family_id, storyteller_id, block, lang, status, story_order, source_hash, created_at, updated_at) values ($1, $2, 'roots', 'ru', 'ready', $3, 'h', '2026-12-01T07:00:00Z', '2026-12-01T07:00:00Z')", [F1, id(11), [id(101)]]);
  await pg.query("insert into books (family_id, status, built_at) values ($1, 'ready', '2026-12-03T12:00:00Z')", [F1]);
  // веха «книга записана» (1B) — событие book_recorded; время — детерминированное, как в supabase/bot-product-metrics.test.ts
  await pg.query("select public.product_track('book_recorded', $1, null, null, '{}'::jsonb, true)", [F1]);
  await pg.query("update product_events set created_at = '2026-12-03T10:00:00Z' where kind = 'book_recorded'");
  await pg.query("insert into ai_usage (step, provider, model, status, cost_usd, created_at, env, family_id) values ('edit', 'gemini', 'm', 'ok', 0.5, '2026-12-01T06:01:00Z', 'prod', $1), ('edit', 'gemini', 'm', 'ok', 5, '2026-12-02T06:00:00Z', 'prod', $2)", [F1, DEMO]);
}, 120_000);
afterAll(async () => {
  await pg.close();
});

function contract(name: string, make: () => AnalyticsRepo) {
  describe(`AnalyticsRepo: ${name}`, () => {
    it("метрики: те же числа, что отдаёт SQL-функция (после normalizeMetrics); демо-семьи нет; в выводе нет id и имён", async () => {
      const m = await make().metrics(W, NOW);
      const raw = (await pg.query<{ m: unknown }>("select public.bot_product_metrics($1, $2, $3) as m", [W.from.toISOString(), W.to.toISOString(), NOW.toISOString()])).rows[0]!.m;
      expect(m).toEqual(normalizeMetrics(raw));
      expect(m!.activity.new_by_source).toEqual({ family: 1 });
      expect(m!.funnel.created).toBe(1);
      const text = JSON.stringify(m);
      expect(text).not.toMatch(/Имя Семьи|Рассказчик|tok-/);
      expect(text).not.toContain(F1);
    });

    it("себестоимость книги: расход ИИ до вехи + сутки, число (numeric приходит строкой); демо нет; без id", async () => {
      const books = await make().unitBooks(W, NOW);
      expect(books).toHaveLength(1);
      expect(books![0]!.usd).toBeCloseTo(0.5);
      expect(typeof books![0]!.usd).toBe("number");
      expect(typeof books![0]!.at).toBe("string");
      expect(JSON.stringify(books)).not.toContain(F1);
    });

    it("пустое окно — нули (не null) и пустой список", async () => {
      const w: Window = { from: new Date("2026-10-01T00:00:00Z"), to: new Date("2026-10-02T00:00:00Z") };
      expect((await make().metrics(w, NOW))!.funnel.created).toBe(0);
      expect(await make().unitBooks(w, NOW)).toEqual([]);
    });

    it("track: событие пишется; once — один раз на семью; props — только числа и короткие коды", async () => {
      await pg.query("delete from product_events where kind = 'pdf_opened'");
      const r = make();
      expect(await r.track({ kind: "pdf_opened", family: F1, story: null, props: {}, once: true })).toEqual({ saved: true });
      expect(await r.track({ kind: "pdf_opened", family: F1, story: null, props: {}, once: true })).toEqual({ saved: false }); // дубль once
      expect(await r.track({ kind: "upload", family: F1, story: null, props: { platform: "iphone", sec: 1.5 }, once: false })).toEqual({ saved: true });
      const n = await pg.query<{ n: number }>("select count(*)::int as n from product_events where family_id = $1 and kind = 'pdf_opened'", [F1]);
      expect(n.rows[0]!.n).toBe(1);
      const up = await pg.query<{ props: Record<string, unknown> }>("select props from product_events where kind = 'upload' order by created_at desc limit 1");
      expect(up.rows[0]!.props).toEqual({ platform: "iphone", sec: 1.5 });
    });

    it("track: демо-семья база не записывает (saved: false, не ошибка)", async () => {
      expect(await make().track({ kind: "upload", family: DEMO, story: null, props: {}, once: false })).toEqual({ saved: false });
    });
  });
}

contract("supabase-js (rpc)", () => new SupabaseAnalyticsRepo(fakeClient(pg)));
contract("Kysely", () => new SqlAnalyticsRepo(db));

describe("до migrate: функций ещё нет", () => {
  it("Kysely: метрики и книги — null, track — missing (42883); supabase-js — PGRST202 → missing", async () => {
    const bare = new PGlite();
    const { db: empty } = pgliteDb(bare);
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const r of [new SqlAnalyticsRepo(empty), new SupabaseAnalyticsRepo(fakeClient(bare))]) {
      expect(await r.metrics(W, NOW)).toBeNull();
      expect(await r.unitBooks(W, NOW)).toBeNull();
      const t = await r.track({ kind: "upload", family: F1, story: null, props: {}, once: false });
      expect(t).toMatchObject({ saved: false, missing: true });
    }
    // в лог — только код, без текста базы и без id
    expect(err.mock.calls.flat().join(" ")).not.toContain(F1);
    err.mockRestore();
    await bare.close();
  });
});
