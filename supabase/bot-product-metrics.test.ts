// P1b (флаг bot_v2): SQL-функции метрик продукта (миграция 20261207140000) — в PGlite на всех миграциях по порядку,
// как npm run db:check. Фикстура: 5 обычных семей + демо-семья «со всем сразу» — демо не попадает ни в одну метрику.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const F1 = id(1), F2 = id(2), F3 = id(3), F4 = id(4), F5 = id(5), DEMO = id(9);
const T1 = id(11), T2 = id(12), T3 = id(13), T4 = id(14), T5 = id(15), TD = id(19);
const S1 = id(101), S1C = id(102), S2 = id(103), S3 = id(104), S5 = id(105), SD = id(109);

const NOW = "2026-12-07T06:00:00Z"; // 11:00 Алматы
const FROM = "2026-11-30T19:00:00Z"; // 01.12 00:00 Алматы
const TO = "2026-12-07T19:00:00Z"; // 08.12 00:00 Алматы

let db: PGlite;

type Metrics = {
  activity: { new_by_source: Record<string, number>; storytellers: number; stories: number; voice_min: number; chapters_ready: number; books_recorded: number };
  funnel: Record<string, number>;
  cohort: Record<string, number>;
  stuck: { no_story: number; roots_idle: number };
  quality: {
    skips: Record<string, { skipped: number; answered: number }>;
    repeats: number;
    fact_rejected: number;
    story_sec: { n: number; from_events: number; p50: number; p90: number };
    chapter_sec: { n: number; p50: number; p90: number };
    failed: { failed: number; total: number };
  };
  uploads: Record<string, { n: number; empty: number; short: number }>;
  centers: Record<string, { new: number; archive: number; sessions: number }>;
  paywall_conv: { d7: { roots: number; paid: number }; d30: { roots: number; paid: number } };
};

async function metrics(from = FROM, to = TO, now = NOW): Promise<Metrics> {
  const { rows } = await db.query<{ m: Metrics }>("select public.bot_product_metrics($1, $2, $3) as m", [from, to, now]);
  return rows[0]!.m;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create schema storage; create table storage.buckets(id text primary key, name text, public boolean);");
  await db.exec("create role service_role nologin;");
  const dir = path.join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".sql")).sort()) await db.exec(readFileSync(path.join(dir, f), "utf8"));

  const fam = (fid: string, src: string, at: string, demo = false, archive = false) =>
    db.query("insert into families (id, name, access_token, source, created_at, is_demo, archive_consent) values ($1, 'Имя Семьи', $2, $3::session_mode, $4, $5, $6)", [fid, `tok-${fid}`, src, at, demo, archive]);
  await fam(F1, "family", "2026-12-01T05:00:00Z");
  await fam(F2, "family", "2026-12-02T05:00:00Z");
  await fam(F3, "kiosk", "2026-12-03T05:00:00Z", false, true);
  await fam(F4, "kiosk", "2026-11-20T05:00:00Z");
  await fam(F5, "family", "2026-11-10T05:00:00Z");
  await fam(DEMO, "family", "2026-12-02T05:00:00Z", true, true);

  const teller = (tid: string, fid: string, consent: string | null) =>
    db.query("insert into storytellers (id, family_id, name, consent_at) values ($1, $2, 'Рассказчик', $3)", [tid, fid, consent]);
  await teller(T1, F1, null);
  await teller(T2, F2, "2026-12-02T05:10:00Z");
  await teller(T3, F3, null);
  await teller(T4, F4, null);
  await teller(T5, F5, "2026-11-10T05:10:00Z");
  await teller(TD, DEMO, "2026-12-02T05:10:00Z");
  await db.query("insert into family_consents (family_id, storyteller_id, kind, policy_version, consent_version, method, created_at) values ($1, $2, 'recording', 'v1', 'v1', 'start', '2026-12-01T05:05:00Z')", [F1, T1]);

  const story = (sid: string, fid: string, tid: string, o: { q?: string; block?: string; status: string; dur: number; at: string; upd: string; parent?: string; transcript?: string }) =>
    db.query(
      "insert into stories (id, family_id, storyteller_id, question_id, block, status, duration_sec, created_at, updated_at, parent_story_id, transcript) values ($1, $2, $3, $4, $5, $6::story_status, $7, $8, $9, $10, $11)",
      [sid, fid, tid, o.q ?? null, o.block ?? null, o.status, o.dur, o.at, o.upd, o.parent ?? null, o.transcript ?? null],
    );
  await story(S1, F1, T1, { q: "roots-01", block: "roots", status: "ready", dur: 120, at: "2026-12-01T06:00:00Z", upd: "2026-12-01T06:05:00Z" });
  await story(S1C, F1, T1, { status: "ready", dur: 30, at: "2026-12-01T06:10:00Z", upd: "2026-12-01T06:12:00Z", parent: S1 });
  await story(S2, F2, T2, { q: "roots-02", block: "roots", status: "failed", dur: 60, at: "2026-12-02T09:00:00Z", upd: "2026-12-02T09:20:00Z" });
  await story(S3, F2, T2, { q: "childhood-02", block: "childhood", status: "ready", dur: 90, at: "2026-12-02T10:00:00Z", upd: "2026-12-02T10:10:00Z", transcript: "Я уже рассказывал об этом, но повторю" });
  await story(S5, F5, T5, { q: "roots-01", block: "roots", status: "ready", dur: 100, at: "2026-11-11T05:00:00Z", upd: "2026-11-11T05:05:00Z" });
  await story(SD, DEMO, TD, { q: "roots-01", block: "roots", status: "ready", dur: 999, at: "2026-12-02T06:00:00Z", upd: "2026-12-02T06:01:00Z", transcript: "я уже говорил" });

  const chapter = (fid: string, tid: string, at: string, upd: string, order: string[]) =>
    db.query("insert into book_chapters (family_id, storyteller_id, block, lang, status, story_order, source_hash, created_at, updated_at) values ($1, $2, 'roots', 'ru', 'ready', $3, 'h', $4, $5)", [fid, tid, order, at, upd]);
  await chapter(F1, T1, "2026-12-01T07:00:00Z", "2026-12-01T07:00:00Z", [S1]);
  await chapter(F5, T5, "2026-11-11T06:00:00Z", "2026-11-11T06:00:00Z", [S5]);
  await chapter(DEMO, TD, "2026-12-02T07:00:00Z", "2026-12-02T07:00:00Z", [SD]);

  const session = (fid: string, tid: string, mode: string, at: string, state: object) =>
    db.query("insert into sessions (family_id, storyteller_id, mode, started_at, state) values ($1, $2, $3::session_mode, $4, $5)", [fid, tid, mode, at, JSON.stringify(state)]);
  await session(F2, T2, "family", "2026-12-02T08:55:00Z", { skipped_question_ids: ["roots-03", "childhood-01"], spine: { fact_rejected: 2 } });
  await session(F2, T2, "family", "2026-12-03T08:55:00Z", { skipped_question_ids: ["roots-03"] }); // тот же пропуск — один раз
  await session(F3, T3, "kiosk", "2026-12-03T06:00:00Z", { skipped_question_ids: null });
  await session(DEMO, TD, "kiosk", "2026-12-02T06:00:00Z", { skipped_question_ids: ["love-01"], spine: { fact_rejected: 9 } });

  await db.query("insert into demo_orders (family_id, product, amount_kzt, status, provider, created_at, paid_at) values ($1, 'digital', 14900, 'paid_demo', 'demo', '2026-12-02T12:00:00Z', '2026-12-02T12:01:00Z')", [F1]);
  await db.query("insert into demo_orders (family_id, product, amount_kzt, status, provider, created_at, paid_at) values ($1, 'print', 39900, 'paid_demo', 'demo', '2026-12-02T12:00:00Z', '2026-12-02T12:01:00Z')", [DEMO]);
  // Т4 (#996): оплата из orders (payments_v2) — F5 (создана 10.11, «Корни» 11.11) оплатила книгу; у F4 (вне окна воронки) —
  // только доп-язык и неоплаченный заказ книги; демо-семья в оплату не попадает. Семьи вне окна — воронку окна не меняют.
  // S3d (#1000): вехи «оплачено» / PDF из orders — только живые деньги (mode = live); демо-заказ оплатой не считается
  const order = (fid: string, status: string, sku: string, createdAt: string, paidAt: string | null, key: string, mode: "live" | "demo" = "live") =>
    db.query(
      "insert into orders (family_id, status, items, amount_kzt, price_version, provider, idempotency_key, created_at, paid_at, mode) values ($1, $2, $3::jsonb, 14900, 'v1', 'demo', $4, $5, $6, $7)",
      [fid, status, JSON.stringify([{ sku, totalKzt: 14900 }]), key, createdAt, paidAt, mode],
    );
  await order(F5, "paid", "book.digital.standard", "2026-11-12T10:00:00Z", "2026-11-12T10:05:00Z", "order-f5-book");
  await order(F4, "paid", "extra.lang.kk", "2026-11-21T10:00:00Z", "2026-11-21T10:05:00Z", "order-f4-lang");
  await order(F4, "pending", "book.digital.standard", "2026-11-22T10:00:00Z", null, "order-f4-pending");
  await order(F4, "paid", "book.print.standard", "2026-11-23T10:00:00Z", "2026-11-23T10:05:00Z", "order-f4-demo-print", "demo");
  await order(DEMO, "paid", "book.digital.standard", "2026-11-12T10:00:00Z", "2026-11-12T10:05:00Z", "order-demo-book");
  await db.query("insert into books (family_id, status, built_at) values ($1, 'ready', '2026-12-03T12:00:00Z')", [F1]);

  const track = (kind: string, fid: string | null, props: object = {}, o: { token?: string; story?: string; once?: boolean; at?: string } = {}) =>
    db.query<{ ok: boolean }>("select public.product_track($1, $2, $3, $4, $5, $6) as ok", [kind, fid, o.token ?? null, o.story ?? null, JSON.stringify(props), o.once ?? false]);
  await track("paywall_shown", null, {}, { token: `tok-${F1}` });
  await track("book_recorded", F1, {}, { once: true });
  await track("story_ready", null, {}, { story: S1, once: true });
  await track("upload", F1, { platform: "iphone", sec: 0 });
  await track("upload", F1, { platform: "iphone", sec: 1.5 });
  await track("upload", F2, { platform: "android", sec: 30 });
  // время событий — детерминированное
  await db.query("update product_events set created_at = '2026-12-02T11:00:00Z' where kind = 'paywall_shown'");
  await db.query("update product_events set created_at = '2026-12-03T10:00:00Z' where kind = 'book_recorded'");
  await db.query("update product_events set created_at = '2026-12-01T06:03:20Z' where kind = 'story_ready'"); // через 200 с
  await db.query("update product_events set created_at = '2026-12-04T10:00:00Z' where kind = 'upload'");

  const usage = (fid: string, cost: number, at: string) =>
    db.query("insert into ai_usage (step, provider, model, status, cost_usd, created_at, env, family_id) values ('edit', 'gemini', 'm', 'ok', $1, $2, 'prod', $3)", [cost, at, fid]);
  await usage(F1, 0.5, "2026-12-01T06:01:00Z");
  await usage(F1, 0.2, "2026-12-05T06:00:00Z"); // позже вехи + сутки — не в себестоимости книги
  await usage(DEMO, 5, "2026-12-02T06:00:00Z");
}, 120_000);

describe("product_events и product_track", () => {
  it("таблица: service_role и RLS", async () => {
    const { rows } = await db.query<{ ok: boolean; rls: boolean }>(
      "select has_table_privilege('service_role', 'public.product_events', 'select,insert,update,delete') as ok, relrowsecurity as rls from pg_class where relname = 'product_events'",
    );
    expect(rows[0]).toEqual({ ok: true, rls: true });
  });

  it("семья по токену и по истории; демо и неизвестная — без записи; once — один раз", async () => {
    const one = async (sql: string, p: unknown[]) => (await db.query<{ ok: boolean }>(sql, p)).rows[0]!.ok;
    const q = "select public.product_track($1, $2, $3, $4, '{}'::jsonb, $5) as ok";
    expect(await one(q, ["pdf_opened", DEMO, null, null, false])).toBe(false);
    expect(await one(q, ["pdf_opened", null, "нет-такого", null, false])).toBe(false);
    expect(await one(q, ["story_ready", null, null, S1, true])).toBe(false); // уже есть
    expect(await one(q, ["story_ready", null, null, S3, true])).toBe(true);
    const { rows } = await db.query<{ family_id: string; story: string }>("select family_id, props->>'story_id' as story from product_events where props->>'story_id' = $1", [S3]);
    expect(rows).toEqual([{ family_id: F2, story: S3 }]);
    await db.query("delete from product_events where props->>'story_id' = $1", [S3]);
    const { rows: demo } = await db.query("select 1 from product_events where family_id = $1", [DEMO]);
    expect(demo).toHaveLength(0);
  });

  it("props — только объект и короткий: длинный текст не пишется", async () => {
    await expect(db.query("select public.product_track('upload', $1, null, null, $2::jsonb)", [F1, JSON.stringify({ text: "а".repeat(500) })])).rejects.toThrow();
  });

  it("каскад: удалили семью — удалились её события", async () => {
    const X = id(50);
    await db.query("insert into families (id, name, access_token) values ($1, 'X', 'tok-x')", [X]);
    await db.query("select public.product_track('pdf_opened', $1)", [X]);
    await db.query("delete from families where id = $1", [X]);
    const { rows } = await db.query("select 1 from product_events where family_id = $1", [X]);
    expect(rows).toHaveLength(0);
  });
});

describe("bot_product_metrics: окно 01.12–07.12 по Алматы", () => {
  it("активность: новые семьи по источникам, рассказчики, рассказы, минуты, главы, книги", async () => {
    const m = await metrics();
    expect(m.activity).toEqual({ new_by_source: { family: 2, kiosk: 1 }, storytellers: 2, stories: 3, voice_min: 5, chapters_ready: 1, books_recorded: 1 });
  });

  it("воронка когорты окна (демо нет)", async () => {
    const m = await metrics();
    expect(m.funnel).toEqual({ created: 3, consent: 2, first_story: 2, roots: 1, paywall: 1, paid: 1, recorded: 1, pdf: 1 });
  });

  it("когорта 7 / 14 дней: окна ещё открыты", async () => {
    const m = await metrics();
    expect(m.cohort).toEqual({ n: 3, roots7: 1, roots14: 1, rec7: 1, rec14: 1, open7: 3, open14: 3 });
  });

  it("застряли: без первой истории > 48 ч (за 30 дней); «Корни» готовы и 7 дней тишины", async () => {
    const m = await metrics();
    expect(m.stuck).toEqual({ no_story: 2, roots_idle: 1 });
  });

  it("качество: пропуски по разделам (повтор пропуска — один раз), повторы, проверка 1C, скорость, failed", async () => {
    const q = (await metrics()).quality;
    expect(q.skips).toEqual({ roots: { skipped: 1, answered: 2 }, childhood: { skipped: 1, answered: 1 } });
    expect(q.repeats).toBe(1);
    expect(q.fact_rejected).toBe(2);
    expect(q.story_sec).toEqual({ n: 2, from_events: 1, p50: 400, p90: 560 });
    expect(q.chapter_sec).toEqual({ n: 1, p50: 3600, p90: 3600 });
    expect(q.failed).toEqual({ failed: 1, total: 3 });
  });

  it("загрузки по платформам: пустые и короче 2 с", async () => {
    expect((await metrics()).uploads).toEqual({ iphone: { n: 2, empty: 1, short: 1 }, android: { n: 1, empty: 0, short: 0 } });
  });

  it("центры: сессии киоска, новые семьи, archive_consent (демо-киоск не считается)", async () => {
    expect((await metrics()).centers).toEqual({ kiosk: { new: 1, archive: 1, sessions: 1 } });
  });

  it("конверсия стены оплаты: «Корни» готовы → оплачено за 7 и 30 дней", async () => {
    // d30: F1 (оплата — demo_orders) и F5 (оплата — orders, #996); демо-семья не считается
    expect((await metrics()).paywall_conv).toEqual({ d7: { roots: 1, paid: 1 }, d30: { roots: 2, paid: 2 } });
  });

  it("#996: вехи из orders — оплата только книгой и только paid; заказ книги — «дошла до оплаты»", async () => {
    const { rows } = await db.query<{ family_id: string; paid_at: string | null; paywall_at: string | null }>(
      "select family_id, paid_at, paywall_at from public.bot_family_milestones($1) where family_id in ($2, $3, $4, $5)",
      [NOW, F1, F4, F5, DEMO],
    );
    const by = Object.fromEntries(rows.map((r) => [r.family_id, r]));
    expect(by[DEMO]).toBeUndefined(); // демо-семьи в вехах нет
    expect(by[F4]!.paid_at).toBeNull(); // доп-язык — не книга, заказ книги не оплачен, печать — демо (S3d: не живые деньги)
    expect(new Date(by[F4]!.paywall_at!).toISOString()).toBe("2026-11-22T10:00:00.000Z"); // pending-заказ с книгой
    expect(new Date(by[F5]!.paid_at!).toISOString()).toBe("2026-11-12T10:05:00.000Z");
    // F1 оплатила по demo_orders (до переноса в orders) — прежняя веха
    expect(new Date(by[F1]!.paid_at!).toISOString()).toBe("2026-12-02T12:01:00.000Z");
  });

  it("граница суток по Алматы: 01.12 00:00 Алматы = 30.11 19:00 UTC; окно с 02.12 не видит F1", async () => {
    const m = await metrics("2026-12-01T19:00:00Z", TO);
    expect(m.activity.new_by_source).toEqual({ family: 1, kiosk: 1 });
    // F1 создана 01.12 10:00 Алматы — в окне «01.12»; F2 — 02.12, не в нём
    const d1 = await metrics(FROM, "2026-12-01T19:00:00Z");
    expect(d1.activity.new_by_source).toEqual({ family: 1 });
  });

  it("пустое окно — нули, не null", async () => {
    const m = await metrics("2026-10-01T00:00:00Z", "2026-10-02T00:00:00Z");
    expect(m.funnel.created).toBe(0);
    expect(m.activity).toEqual({ new_by_source: {}, storytellers: 0, stories: 0, voice_min: 0, chapters_ready: 0, books_recorded: 0 });
    expect(m.quality.story_sec.n).toBe(0);
    expect(m.uploads).toEqual({});
  });

  it("в выводе нет имён и токенов", async () => {
    const text = JSON.stringify(await metrics());
    expect(text).not.toMatch(/Имя Семьи|Рассказчик|tok-|повторю/);
    for (const f of [F1, F2, F3, F4, F5, DEMO]) expect(text).not.toContain(f);
  });
});

describe("bot_unit_costs", () => {
  it("книга F1: расход ИИ до вехи + сутки; демо нет; без id", async () => {
    const { rows } = await db.query<{ u: { at: string; usd: number }[] }>("select public.bot_unit_costs($1, $2, $3) as u", [FROM, TO, NOW]);
    expect(rows[0]!.u).toHaveLength(1);
    expect(Number(rows[0]!.u[0]!.usd)).toBeCloseTo(0.5);
    expect(JSON.stringify(rows[0]!.u)).not.toContain(F1);
  });
});
