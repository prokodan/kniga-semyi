// А3-7: область admin — контрактный тест «память = Kysely (PGlite)» для хранилищ, у которых есть память
// (ссылки носителей, проверки, маршруты ИИ), и запросы админки на Kysely: семьи, главы, голос, демо, лимит PIN, качество.
// Все миграции прогоняются в PGlite (docs/REPOSITORY.md §3). Ловушки: время «…123Z» (мс), numeric → Number(), jsonb только через
// json(), NULL ≠ json(null), пустой in () и пустой set, колонки без открытого families.access_token.
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { DbSource, MemorySource, type AdminSource } from "@/app/admin/ai/_lib/source";
import { MemoryCheckStore, type CheckStore } from "@/app/admin/quality/checks/_lib/repo";
import { MemoryReviewStore, type ReviewStore } from "@/app/admin/reviews/_lib/repo";
import { MemoryStore } from "@/lib/ai/store";
import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlAdminAi } from "./ai-sql";
import { SqlAdminQuality } from "./quality-sql";
import { SqlCheckStore, SqlReviewStore } from "./reviews-sql";
import { SqlAdminChapters, SqlAdminDemo, SqlAdminFamilies, SqlAdminLookup, SqlAdminVoice, SqlPinAttempts } from "./sql";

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

const MS = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;

const newFamily = async (over: Record<string, unknown> = {}) => {
  const f = await db
    .insertInto("families")
    .values({ name: "Семья А.", ...over } as never)
    .returning("id")
    .executeTakeFirstOrThrow();
  const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Рассказчик А." }).returning("id").executeTakeFirstOrThrow();
  return { familyId: f.id, storytellerId: st.id };
};

const newStory = async (familyId: string, storytellerId: string, over: Record<string, unknown> = {}) =>
  (
    await db
      .insertInto("stories")
      .values({ family_id: familyId, storyteller_id: storytellerId, ...over } as never)
      .returning("id")
      .executeTakeFirstOrThrow()
  ).id;

// ---------------- ссылки носителей и проверки: память = Kysely ----------------

const seed = (position: number, extra: Record<string, unknown> = {}) => ({
  position,
  kind: "chapter" as const,
  source_lang: "ru" as const,
  target_lang: "ko" as const,
  title: position ? null : "Глава",
  source_text: `Текст ${position}`,
  model_text: `텍스트 ${position}`,
  prompt_version: position ? null : "v1",
  persona: "demo:kim",
  ...extra,
});
const ratings = { meaning: 4, fluency: 5 } as never;
const fb = (item_id: string, paragraph: number, over: Record<string, unknown> = {}) => ({
  item_id,
  paragraph,
  edited_text: paragraph >= 0 ? "правка" : null,
  ratings,
  comment: null,
  skipped: false,
  ...over,
});

function reviewContract(name: string, make: () => ReviewStore) {
  describe(`ссылки носителей (#232): ${name}`, () => {
    it("создать → найти по хэшу → тексты по порядку → отзыв (upsert) → отозвать", async () => {
      const store = make();
      const hash = randomUUID().replace(/-/g, "");
      const link = await store.createLink(
        { token_hash: hash, pair: "ru-ko", mode: "texts", reviewer_label: "А. К.", items_set: "demo", expires_at: "2030-01-01T00:00:00.000Z" } as never,
        [seed(1), seed(0)],
      );
      expect(link).toMatchObject({ pair: "ru-ko", reviewer_label: "А. К.", items_set: "demo", revoked_at: null });
      expect(link).not.toHaveProperty("token_hash");
      expect(link.created_at).toMatch(MS);

      const found = await store.findByHash(hash);
      expect(found?.id).toBe(link.id);
      expect(await store.findByHash("нет-такого")).toBeNull();

      const b = await store.bundle(found!);
      expect(b.items.map((i) => i.position)).toEqual([0, 1]);
      expect(b.items[0]).toMatchObject({ title: "Глава", prompt_version: "v1", persona: "demo:kim", source_lang: "ru", target_lang: "ko" });
      expect(b.items[1]!.title).toBeNull();
      expect(b.feedback).toEqual([]);

      const item = b.items[0]!.id;
      expect(await store.saveFeedback(link.id, fb(item, 0) as never)).toBe(true);
      expect(await store.saveFeedback(link.id, fb(item, 0, { edited_text: "новая правка", comment: "к" }) as never)).toBe(true); // upsert
      expect(await store.saveFeedback(link.id, fb(item, -1, { skipped: true, ratings: {} }) as never)).toBe(true);
      expect(await store.saveFeedback(link.id, fb(randomUUID(), 0) as never)).toBe(false); // чужой текст
      const after = (await store.bundle(found!)).feedback.sort((a, b2) => a.paragraph - b2.paragraph);
      expect(after).toHaveLength(2);
      expect(after[0]).toMatchObject({ paragraph: -1, skipped: true, edited_text: null, ratings: {} });
      expect(after[1]).toMatchObject({ paragraph: 0, edited_text: "новая правка", comment: "к", ratings: { meaning: 4, fluency: 5 }, skipped: false });
      expect(after[1]!.updated_at).toMatch(MS);

      await store.revokeLink(link.id);
      const revoked = (await store.findByHash(hash))!.revoked_at;
      expect(revoked).toMatch(MS);
      await store.revokeLink(link.id); // повтор не двигает время отзыва
      expect((await store.findByHash(hash))!.revoked_at).toBe(revoked);
    });

    it("ссылки — новые сверху; без текстов ссылка тоже создаётся", async () => {
      const store = make();
      const a = await store.createLink({ token_hash: randomUUID(), pair: "ru-ko", mode: "texts", reviewer_label: "первая", items_set: "x", expires_at: "2030-01-01T00:00:00.000Z" } as never, []);
      await new Promise((r) => setTimeout(r, 5));
      const b = await store.createLink({ token_hash: randomUUID(), pair: "ru-ko", mode: "texts", reviewer_label: "вторая", items_set: "x", expires_at: "2030-01-01T00:00:00.000Z" } as never, [seed(0)]);
      const ids = (await store.links()).map((l) => l.id);
      expect(ids.indexOf(b.id)).toBeLessThan(ids.indexOf(a.id));
      expect((await store.bundle(a)).items).toEqual([]);
    });
  });
}

reviewContract("память", () => new MemoryReviewStore());
reviewContract("Kysely", () => new SqlReviewStore(db));

const checkSeed = (position: number, terms: unknown = [{ term: "апа", hint: "старшая сестра" }]) => ({
  ...seed(position),
  focus_terms: terms as never,
  item_ref: null,
});

function checkContract(name: string, make: () => CheckStore) {
  describe(`проверки (#353): ${name}`, () => {
    const newLink = (label: string) => ({
      token_hash: randomUUID().replace(/-/g, ""),
      pair: "ru-ko",
      kind: "text",
      criteria: ["meaning", "fluency"],
      ui_lang: "ru",
      reviewer_label: label,
      items_set: "quality",
      expires_at: "2030-01-01T00:00:00.000Z",
    });

    it("ссылка со словами-фокусом, отзыв с терминами, «Готово», отзыв ссылки", async () => {
      const store = make();
      const nl = newLink("К.");
      const link = await store.createLink(nl as never, [checkSeed(0), checkSeed(1, null)] as never);
      expect(link).toMatchObject({ pair: "ru-ko", kind: "text", criteria: ["meaning", "fluency"], ui_lang: "ru", completed_at: null, revoked_at: null });
      const b = await store.bundle((await store.findByHash(nl.token_hash))!);
      expect(b.items[0]!.focus_terms).toEqual([{ term: "апа", hint: "старшая сестра" }]);
      expect(b.items[1]!.focus_terms).toBeNull(); // «нет» — SQL NULL, не json(null)
      const item = b.items[0]!.id;
      expect(await store.saveFeedback(link.id, { ...fb(item, -1), terms: { апа: "ok" } } as never)).toBe(true);
      expect(await store.saveFeedback(link.id, { ...fb(item, -1, { comment: "ещё" }), terms: null } as never)).toBe(true);
      expect(await store.saveFeedback(link.id, { ...fb(randomUUID(), -1), terms: null } as never)).toBe(false);
      const f = (await store.bundle(link)).feedback;
      expect(f).toHaveLength(1);
      expect(f[0]).toMatchObject({ comment: "ещё", terms: {}, ratings: { meaning: 4, fluency: 5 } });

      await store.complete(link.id);
      const done = (await store.findByHash(nl.token_hash))!.completed_at;
      expect(done).toMatch(MS);
      await store.complete(link.id);
      expect((await store.findByHash(nl.token_hash))!.completed_at).toBe(done);
      await store.revoke(link.id);
      expect((await store.findByHash(nl.token_hash))!.revoked_at).toMatch(MS);
      expect((await store.links()).map((l) => l.id)).toContain(link.id);
    });

    it("keepOriginal: kept ставится только там, где носитель отметил «непонятен оригинал» (terms[«$»]); остальное не трогаем", async () => {
      const store = make();
      const nl = newLink("Л.");
      const link = await store.createLink(nl as never, [checkSeed(0), checkSeed(1)] as never);
      const items = (await store.bundle(link)).items;
      const [a, b] = [items[0]!.id, items[1]!.id];
      await store.saveFeedback(link.id, { ...fb(a, -1), terms: { апа: "ok", $: { unclear: true } } } as never);
      await store.saveFeedback(link.id, { ...fb(a, 0), terms: { апа: "ok" } } as never);
      await store.saveFeedback(link.id, { ...fb(b, -1), terms: { апа: "ok" } } as never);
      await store.keepOriginal(a);
      const f = (await store.bundle(link)).feedback;
      const of = (id: string, p: number) => f.find((x) => x.item_id === id && x.paragraph === p)!;
      expect(of(a, -1).terms).toEqual({ апа: "ok", $: { unclear: true, kept: true } });
      expect(of(a, 0).terms).toEqual({ апа: "ok" });
      expect(of(b, -1).terms).toEqual({ апа: "ok" });
    });
  });
}

checkContract("память", () => new MemoryCheckStore());
checkContract("Kysely", () => new SqlCheckStore(db));

// ---------------- маршруты и провайдеры ИИ: MemorySource = DbSource(Kysely) ----------------

function aiContract(name: string, make: () => Promise<AdminSource>) {
  describe(`/admin/ai: ${name}`, () => {
    it("маршрут: строки нет → создаётся из умолчаний с правкой; потом правится по месту", async () => {
      const src = await make();
      const before = await src.getRoute("edit");
      await src.saveRoute("edit", { enabled: false, pinned_provider: "openai" });
      const r = await src.getRoute("edit");
      expect(r).toMatchObject({ enabled: false, pinned_provider: "openai", timeout_ms: before.timeout_ms });
      expect(r.providers).toEqual(before.providers);
      await src.saveRoute("edit", { pinned_provider: null, providers: before.providers.slice(0, 1) });
      const r2 = await src.getRoute("edit");
      expect(r2.pinned_provider).toBeNull(); // NULL, не строка и не пропуск
      expect(r2.providers).toHaveLength(1);
      expect(r2.enabled).toBe(false); // не тронуто
      await src.saveRoute("edit", {}); // пустой патч — не ошибка
      expect((await src.getRoute("edit")).providers).toHaveLength(1);
    });

    it("провайдер: бюджет — число, null снимает лимит; неизвестный — ошибка", async () => {
      const src = await make();
      const routes = await src.listRoutes();
      await src.saveProvider("openai", { daily_budget_usd: 1.5, monthly_budget_usd: 20, paid: true, cooldown_minutes: 7 });
      let p = (await src.listProviders(routes)).find((x) => x.provider === "openai")!;
      expect(p).toMatchObject({ daily_budget_usd: 1.5, monthly_budget_usd: 20, paid: true, cooldown_minutes: 7 });
      expect(typeof p.daily_budget_usd).toBe("number");
      await src.saveProvider("openai", { daily_budget_usd: null });
      p = (await src.listProviders(routes)).find((x) => x.provider === "openai")!;
      expect(p.daily_budget_usd).toBeNull();
      expect(p.monthly_budget_usd).toBe(20);
      await expect(src.saveProvider("нет-такого", { enabled: true })).rejects.toThrow(/Неизвестный провайдер/);
    });
  });
}

aiContract("память", async () => new MemorySource(new MemoryStore()));
aiContract("Kysely", async () => {
  // у выборки в тесте чистая таблица маршрутов: миграции кладут умолчания, сбрасываем, чтобы «строки нет» было настоящим
  await db.deleteFrom("ai_routes").where("step", "=", "edit").execute();
  await db.deleteFrom("ai_providers").where("provider", "=", "openai").execute();
  return new DbSource(new SqlAdminAi(db));
});

describe("/admin/ai на Kysely: расход, ошибки, себестоимость", () => {
  const ai = () => new SqlAdminAi(db);

  it("numeric → Number, время мс, env только когда колонка есть; ошибки — три статуса, новые сверху", async () => {
    const { familyId, storytellerId } = await newFamily({ is_demo: true });
    const storyId = await newStory(familyId, storytellerId);
    const base = { step: "edit", provider: "openai", model: "m", input_tokens: 1, output_tokens: 1, latency_ms: 1 };
    const ts = (s: string) => `2030-03-01T00:00:${s}.250Z`;
    await db
      .insertInto("ai_usage")
      .values([
        { ...base, status: "ok", cost_usd: "0.0123", story_id: storyId, created_at: ts("01") },
        { ...base, status: "error", cost_usd: "0", error: "сбой", created_at: ts("02") },
        { ...base, status: "timeout", cost_usd: "0", error: "долго", created_at: ts("03") },
        { ...base, status: "cache_hit", cost_usd: "0", story_id: storyId, created_at: ts("04") },
      ] as never)
      .execute();
    expect(await ai().hasUsageColumn("env")).toBe(true);
    expect(await ai().hasUsageColumn("family_id")).toBe(true);
    const rows = (await ai().usageSince(new Date("2030-03-01T00:00:00Z"), true)).filter((r) => r.created_at.startsWith("2030-03-01"));
    expect(rows).toHaveLength(4);
    expect(rows[0]).toMatchObject({ status: "ok", cost_usd: 0.0123, env: "prod" });
    expect(typeof rows[0]!.cost_usd).toBe("number");
    expect(rows[0]!.created_at).toBe(ts("01"));
    expect((await ai().usageSince(new Date("2030-03-01T00:00:00Z"), false))[0]).not.toHaveProperty("env");
    expect(await ai().usageSince(new Date("2031-01-01T00:00:00Z"), true)).toEqual([]);

    const errs = (await ai().recentErrors(10)).filter((r) => r.created_at.startsWith("2030-03-01"));
    expect(errs.map((e) => e.status)).toEqual(["timeout", "error"]);
    expect(errs[0]).toMatchObject({ error: "долго", cost_usd: 0 });
    expect(await ai().recentErrors(1)).toHaveLength(1);

    const cost = await ai().bookCostUsage(["family_id", "env"]);
    expect(cost.every((r) => r.status !== "cache_hit")).toBe(true);
    expect(cost.find((r) => r.story_id === storyId)).toMatchObject({ cost_usd: 0.0123, env: "prod" });
    const noFam = await ai().bookCostUsage([]);
    expect(noFam.every((r) => r.story_id !== null)).toBe(true);
    expect(noFam[0]).not.toHaveProperty("env");
    expect((await ai().bookCostStories()).find((s) => s.id === storyId)).toMatchObject({ family_id: familyId, status: "uploaded", parent_story_id: null });
    expect((await ai().bookCostFamilies()).find((f) => f.id === familyId)).toEqual({ id: familyId, is_demo: true });
  });

  it("маршрут: providers — jsonb-массив (не строка); вставка и правка; пустой патч провайдера не уходит в базу", async () => {
    await db.deleteFrom("ai_routes").where("step", "=", "quote").execute();
    const providers = [{ provider: "gemini", model: "g" }, { provider: "openai", model: "o" }];
    await ai().insertRoute({ step: "quote", providers, pinned_provider: null, timeout_ms: 1234, enabled: true });
    expect(await ai().routeRow("quote")).toMatchObject({ step: "quote", providers, pinned_provider: null, timeout_ms: 1234, enabled: true });
    await ai().updateRoute("quote", { providers: [providers[1]], pinned_provider: "openai" });
    expect(await ai().routeRow("quote")).toMatchObject({ providers: [providers[1]], pinned_provider: "openai" });
    expect(await ai().routeRow("нет-шага")).toBeNull();
    await ai().updateProvider("openai", {}); // пустой set
    await ai().updateRoute("quote", {});
    expect((await ai().routeRows()).some((r) => r.step === "quote")).toBe(true);
    expect(await ai().providerExists("openai")).toBe(true);
    expect(await ai().providerExists("нет-такого")).toBe(false);
  });
});

// ---------------- лимит PIN ----------------

describe("лимит PIN на Kysely", () => {
  it("неудачи с мс-временем, новые сверху; окно и limit; clear — только свой IP; purge — старые", async () => {
    const pins = new SqlPinAttempts(db);
    const scope = `admin-${randomUUID()}`;
    const t0 = Date.parse("2031-05-05T10:00:00.000Z");
    for (const i of [0, 1, 2, 3]) await pins.addFail(scope, "ip-a", new Date(t0 + i * 1000 + 123));
    await pins.addFail(scope, "ip-b", new Date(t0));
    const all = await pins.failTimes(scope, "ip-a", new Date(t0 - 60_000), 10);
    expect(all).toEqual([t0 + 3123, t0 + 2123, t0 + 1123, t0 + 123]); // мс не теряются (µs у pg → Date.parse)
    expect(await pins.failTimes(scope, "ip-a", new Date(t0 + 2000), 10)).toEqual([t0 + 3123, t0 + 2123]);
    expect(await pins.failTimes(scope, "ip-a", new Date(t0 - 60_000), 2)).toHaveLength(2);
    await pins.clear(scope, "ip-a");
    expect(await pins.failTimes(scope, "ip-a", new Date(t0 - 60_000), 10)).toEqual([]);
    expect(await pins.failTimes(scope, "ip-b", new Date(t0 - 60_000), 10)).toEqual([t0]);
    await pins.purgeBefore(new Date(t0 + 1));
    expect(await pins.failTimes(scope, "ip-b", new Date(t0 - 60_000), 10)).toEqual([]);
  });
});

// ---------------- /admin/families ----------------

describe("/admin/families на Kysely", () => {
  const fam = () => new SqlAdminFamilies(db);

  it("список семей без открытого access_token; labs читаются и пишутся целиком", async () => {
    const { familyId } = await newFamily({ name: "Семья Ф." });
    const row = (await fam().families()).find((f) => f.id === familyId)!;
    expect(row).toMatchObject({ id: familyId, name: "Семья Ф.", is_demo: false });
    expect(row).not.toHaveProperty("access_token");
    expect(row.created_at).toMatch(MS);
    expect(await fam().labs(familyId)).toBeTruthy(); // у новой семьи колонка не undefined
    expect(await fam().setLabs(familyId, ["a", "b"])).toBe(true);
    expect(await fam().labs(familyId)).toEqual(["a", "b"]);
    expect((await fam().families()).find((f) => f.id === familyId)!.labs).toEqual(["a", "b"]);
    expect(await fam().setLabs(familyId, [])).toBe(true); // пустой список — не «нет»
    expect(await fam().labs(familyId)).toEqual([]);
    expect(await fam().labs(randomUUID())).toBeUndefined();
    expect(await fam().setLabs(randomUUID(), ["x"])).toBe(false);
  });

  it("истории, книги, заказы; расход ИИ — число, строки с нулём не попадают", async () => {
    const { familyId, storytellerId } = await newFamily();
    const parent = await newStory(familyId, storytellerId, { question_id: "q1", block: "roots", status: "ready" });
    const child = await newStory(familyId, storytellerId, { parent_story_id: parent });
    await db.insertInto("books").values({ family_id: familyId, status: "ready", page_count: 12 } as never).execute();
    await db
      .insertInto("demo_orders")
      .values({ family_id: familyId, product: "book", amount_kzt: 45000, extras: json([]) as never, status: "paid_demo" } as never)
      .execute();
    const stories = (await fam().stories()).filter((s) => s.family_id === familyId);
    expect(stories.find((s) => s.id === parent)).toMatchObject({ status: "ready", block: "roots", question_id: "q1", parent_story_id: null });
    expect(stories.find((s) => s.id === child)!.parent_story_id).toBe(parent);
    expect((await fam().books()).find((b) => b.family_id === familyId)).toMatchObject({ status: "ready", page_count: 12 });
    expect((await fam().orders()).find((o) => o.family_id === familyId)).toMatchObject({ product: "book", amount_kzt: 45000, status: "paid_demo" });

    const u = { step: "edit", provider: "openai", model: "m", status: "ok" };
    await db
      .insertInto("ai_usage")
      .values([
        { ...u, cost_usd: "0.5", story_id: parent },
        { ...u, cost_usd: "0.25", family_id: familyId },
        { ...u, cost_usd: "0", story_id: child },
      ] as never)
      .execute();
    const usage = (await fam().usage()).filter((r) => r.story_id === parent || r.story_id === child || r.family_id === familyId);
    expect(usage.map((r) => r.cost_usd).sort()).toEqual([0.25, 0.5]);
    expect(usage.every((r) => typeof r.cost_usd === "number")).toBe(true);
  });

  it("костяк: берутся только сессии с state.spine, объект приходит объектом", async () => {
    const { familyId, storytellerId } = await newFamily();
    const spine = { items: [{ id: "s1", text: "Пункт" }], cursor: 0 };
    await db.insertInto("sessions").values({ family_id: familyId, storyteller_id: storytellerId, state: json({ spine }) as never }).execute();
    await db.insertInto("sessions").values({ family_id: familyId, storyteller_id: storytellerId, state: json({}) as never }).execute();
    await db.insertInto("sessions").values({ family_id: familyId, storyteller_id: storytellerId, state: json({ spine: null }) as never }).execute();
    const mine = (await fam().spines()).filter((r) => r.family_id === familyId);
    expect(mine).toHaveLength(1);
    expect(mine[0]!.spine).toEqual(spine);
    expect(mine[0]!.started_at).toMatch(MS);
  });

  it("ссылки на семьи и имена: пустой список — пустой ответ, остальное — по id", async () => {
    const { familyId, storytellerId } = await newFamily({ is_demo: true });
    const lk = new SqlAdminLookup(db);
    expect(await lk.familyRefs([])).toEqual([]);
    expect(await lk.tellerNames([])).toEqual([]);
    const refs = await lk.familyRefs([familyId, randomUUID()]);
    expect(refs).toHaveLength(1);
    expect(refs[0]).toMatchObject({ id: familyId, name: "Семья А.", is_demo: true });
    expect(refs[0]!.book_langs).toBeTruthy();
    expect(await lk.tellerNames([storytellerId])).toEqual([{ id: storytellerId, name: "Рассказчик А." }]);
  });
});

// ---------------- /admin/chapters ----------------

describe("/admin/chapters на Kysely", () => {
  const ch = () => new SqlAdminChapters(db);
  const newChapter = async (familyId: string, storytellerId: string, over: Record<string, unknown> = {}) =>
    (
      await db
        .insertInto("book_chapters")
        .values({ family_id: familyId, storyteller_id: storytellerId, block: "roots", lang: "ru", status: "ready", source_hash: "h1", ...over } as never)
        .returning("id")
        .executeTakeFirstOrThrow()
    ).id;

  it("решение по главе: NULL ≠ JSON null; список и одна глава без лишних колонок", async () => {
    const { familyId, storytellerId } = await newFamily();
    const id = await newChapter(familyId, storytellerId, { title: "Тополь" });
    expect((await ch().chapter(id))!.review).toBeNull();
    await ch().setReview(id, { decision: "hide", at: "2030-01-01T00:00:00.000Z" } as never);
    expect((await ch().chapter(id))!.review).toEqual({ decision: "hide", at: "2030-01-01T00:00:00.000Z" });
    await ch().setReview(id, null);
    expect((await ch().chapter(id))!.review).toBeNull();
    const raw = await pg.query<{ n: number }>(`select count(*)::int n from book_chapters where id = $1 and review is null`, [id]);
    expect(raw.rows[0]!.n).toBe(1); // настоящий SQL NULL, а не jsonb 'null'
    expect(await ch().chapter(randomUUID())).toBeNull();
    const recent = await ch().recentChapters(500);
    expect(recent.find((c) => c.id === id)).toMatchObject({ family_id: familyId, title: "Тополь", lang: "ru" });
    expect(recent.find((c) => c.id === id)!.updated_at).toMatch(MS);
    expect(await ch().recentChapters(1)).toHaveLength(1);
  });

  it("готовые истории: только основные, ready, с разделом; главы семьи; пересборка и удаление (пустые списки — без запроса)", async () => {
    const { familyId, storytellerId } = await newFamily();
    const ok = await newStory(familyId, storytellerId, { status: "ready", block: "roots" });
    await newStory(familyId, storytellerId, { status: "ready", block: null });
    await newStory(familyId, storytellerId, { status: "editing", block: "roots" });
    await newStory(familyId, storytellerId, { status: "ready", block: "roots", parent_story_id: ok });
    const mine = await ch().readyStoriesOf(familyId);
    expect(mine).toEqual([{ family_id: familyId, storyteller_id: storytellerId, block: "roots" }]);
    const all = (await ch().readyStories(1000)).filter((s) => s.family_id === familyId);
    expect(all).toHaveLength(1);
    expect(all[0]!.updated_at).toMatch(MS);

    const c1 = await newChapter(familyId, storytellerId);
    const c2 = await newChapter(familyId, storytellerId, { lang: "ko", block: "roots" });
    const c3 = await newChapter(familyId, storytellerId, { block: "childhood", status: "assembling" });
    expect((await ch().chaptersOf(familyId)).map((c) => c.id).sort()).toEqual([c1, c2, c3].sort());
    expect(await ch().readyChapterFamilies([])).toEqual([]);
    expect((await ch().readyChapterFamilies([familyId])).length).toBe(2);

    await ch().rehashChapters([]);
    await ch().deleteChapters([]);
    await ch().rehashChapters([c1, c2]);
    const hashes = await pg.query<{ source_hash: string }>(`select source_hash from book_chapters where id in ($1, $2, $3) order by id`, [c1, c2, c3]);
    expect(hashes.rows.filter((r) => r.source_hash === "")).toHaveLength(2);
    await ch().deleteChapters([c1, c2]);
    expect((await ch().chaptersOf(familyId)).map((c) => c.id)).toEqual([c3]);
  });
});

// ---------------- /admin/voice и демо ----------------

describe("/admin/voice и демо-блок на Kysely", () => {
  it("озвучка: шаги tts / pronounce со статусом ok с момента; numeric → Number; слова словаря; длительности библиотеки", async () => {
    const { familyId } = await newFamily();
    const v = new SqlAdminVoice(db);
    const u = { provider: "openai", model: "m", family_id: familyId, created_at: "2032-01-01T00:00:00.250Z" };
    await db
      .insertInto("ai_usage")
      .values([
        { ...u, step: "tts", status: "ok", cost_usd: "0.031" },
        { ...u, step: "pronounce", status: "ok", cost_usd: "0.002" },
        { ...u, step: "tts", status: "error", cost_usd: "0" },
        { ...u, step: "edit", status: "ok", cost_usd: "1" },
        { ...u, step: "tts", status: "ok", cost_usd: "9", created_at: "2031-12-31T23:59:59.000Z" },
      ] as never)
      .execute();
    const rows = (await v.usage("2032-01-01T00:00:00.000Z", 1000)).filter((r) => r.family_id === familyId);
    expect(rows.map((r) => [r.step, r.cost_usd]).sort()).toEqual([["pronounce", 0.002], ["tts", 0.031]]);

    await db.insertInto("family_entities").values([{ family_id: familyId, kind: "word", name_ru: "а" }, { family_id: familyId, kind: "word", name_ru: "б" }] as never).execute();
    expect((await v.entityFamilyIds(100000)).filter((x) => x === familyId)).toHaveLength(2);

    const clip = { text: "т", synth_text: "т", voice: "v", model: "m" };
    await db
      .insertInto("voice_clips")
      .values([
        { ...clip, hash: randomUUID(), kind: "library", status: "ready", duration_ms: 1500 },
        { ...clip, hash: randomUUID(), kind: "library", status: "pending", duration_ms: 9999 },
        { ...clip, hash: randomUUID(), kind: "live", status: "ready", duration_ms: 7777 },
      ] as never)
      .execute();
    const ms = await v.libraryClipMs(1000);
    expect(ms).toContain(1500);
    expect(ms).not.toContain(9999);
    expect(ms).not.toContain(7777);
    expect(await v.familyRefs([familyId])).toHaveLength(1); // AdminVoiceDb расширяет AdminLookupDb
  });

  it("демо: привязка записи и состояние (семья, истории без родителя, последняя книга, история киоска)", async () => {
    const { familyId, storytellerId } = await newFamily();
    const kiosk = await newStory(familyId, storytellerId, { status: "ready" });
    const d = new SqlAdminDemo(db);
    await d.setConsentAudio(storytellerId, "consent/x.webm");
    await d.setStoryAudio(kiosk, "stories/x.webm");
    const t = await pg.query<{ consent_audio_url: string }>(`select consent_audio_url from storytellers where id = $1`, [storytellerId]);
    expect(t.rows[0]!.consent_audio_url).toBe("consent/x.webm");
    await db.insertInto("books").values([{ family_id: familyId, status: "draft", created_at: "2030-01-01T00:00:00Z" }, { family_id: familyId, status: "ready", page_count: 30, created_at: "2030-02-01T00:00:00Z" }] as never).execute();
    const s = await d.demoState(familyId, kiosk);
    expect(s).toEqual({ familyExists: true, stories: [{ status: "ready", audio_url: "stories/x.webm" }], book: { status: "ready", page_count: 30 }, kioskStoryExists: true });
    expect(await d.demoState(randomUUID(), randomUUID())).toEqual({ familyExists: false, stories: [], book: null, kioskStoryExists: false });
  });
});

// ---------------- /admin/quality ----------------

describe("/admin/quality на Kysely", () => {
  const q = () => new SqlAdminQuality(db);

  const newFinding = async (over: Record<string, unknown> = {}) =>
    (
      await db
        .insertInto("quality_findings")
        .values({
          pair: "ru-ko",
          component: "glossary",
          severity: "major",
          summary: "апа — старшая сестра",
          fix: json({ kind: "glossary", wrong: "тётя", right: "апа" }) as never,
          fingerprint: randomUUID(),
          ...over,
        } as never)
        .returning("id")
        .executeTakeFirstOrThrow()
    ).id;

  it("находки пары: только новые; объект fix приходит объектом; сводки по id (пустой список — без запроса)", async () => {
    const a = await newFinding({ pair: "ru-kk" });
    const b = await newFinding({ pair: "ru-kk", status: "dismissed" });
    const pf = await q().pairFindings("ru-kk", 100);
    expect(pf).toEqual([{ fix: { kind: "glossary", wrong: "тётя", right: "апа" }, summary: "апа — старшая сестра" }]);
    expect(await q().findingBriefs([])).toEqual([]);
    const briefs = await q().findingBriefs([a, b]);
    expect(briefs).toHaveLength(2);
    expect(briefs.find((x) => x.id === a)).toMatchObject({ pair: "ru-kk", component: "glossary", severity: "major", count: 1, feedback_ids: [], fix: { right: "апа" } });
  });

  it("предложения: фильтр по статусам только если он непустой; patch без полей — не запрос; releaseFindings трогает только свои находки", async () => {
    const pair = "ru-xx";
    const mk = async (status: string) =>
      (await db.insertInto("quality_proposals").values({ pair, status, summary: "s", files: ["prompts/translate.ko.md"], issues: [3], eval_before: json({ k: 1 }) as never } as never).returning("id").executeTakeFirstOrThrow()).id;
    const p1 = await mk("draft");
    const p2 = await mk("rejected");
    expect((await q().proposals({ pair, limit: 10 })).map((p) => p.id).sort()).toEqual([p1, p2].sort());
    expect((await q().proposals({ pair, statuses: [], limit: 10 })).length).toBe(2); // пустой фильтр = без фильтра
    expect((await q().proposals({ pair, statuses: ["rejected"], limit: 10 })).map((p) => p.id)).toEqual([p2]);
    expect(await q().proposals({ pair, limit: 1 })).toHaveLength(1);
    const one = (await q().proposal(p1))!;
    expect(one).toMatchObject({ pair, files: ["prompts/translate.ko.md"], issues: [3], eval_before: { k: 1 }, eval_after: null, status: "draft", reject_reason: null, pr_number: null });
    expect(one.created_at).toMatch(MS);
    expect(await q().proposal(randomUUID())).toBeNull();

    await q().patchProposal(p1, {});
    await q().patchProposal(p1, { status: "rejected", reject_reason: "не то", error: undefined });
    expect(await q().proposal(p1)).toMatchObject({ status: "rejected", reject_reason: "не то", error: null });

    const f1 = await newFinding({ status: "proposed", proposal_id: p1 });
    const f2 = await newFinding({ status: "proposed", proposal_id: p2 });
    expect(await q().releaseFindings([], p1, { status: "new", proposal_id: null })).toBe(0);
    expect(await q().releaseFindings([f1, f2], p1, { status: "new", proposal_id: null })).toBe(1); // f2 — другого предложения
    const rows = await pg.query<{ id: string; status: string; proposal_id: string | null }>(`select id, status, proposal_id from quality_findings where id in ($1, $2)`, [f1, f2]);
    expect(rows.rows.find((r) => r.id === f1)).toMatchObject({ status: "new", proposal_id: null });
    expect(rows.rows.find((r) => r.id === f2)).toMatchObject({ status: "proposed", proposal_id: p2 });
    expect(await q().releaseFindings([f2], p2, { status: "dismissed" })).toBe(1); // proposal_id остаётся
    expect((await pg.query<{ proposal_id: string | null }>(`select proposal_id from quality_findings where id = $1`, [f2])).rows[0]!.proposal_id).toBe(p2);
  });

  it("материал проверок: строки банка пары, прогоны, тексты, личности; id текста по строке банка", async () => {
    const persona = (await db.insertInto("quality_personas").values({ pair: "ru-ko", name: "Тётя Аня", bio: "биография" } as never).returning("id").executeTakeFirstOrThrow()).id;
    const text = (await db.insertInto("quality_texts").values({ pair: "ru-ko", persona_id: persona, event: "свадьба", text_src: "т".repeat(30), nuance_tags: ["kinship"] } as never).returning("id").executeTakeFirstOrThrow()).id;
    const textNoPersona = (await db.insertInto("quality_texts").values({ pair: "ru-ko", text_src: "т".repeat(30) } as never).returning("id").executeTakeFirstOrThrow()).id;
    const run = (await db.insertInto("quality_runs").values({ kind: "text", ref_id: text, pair: "ru-ko" } as never).returning("id").executeTakeFirstOrThrow()).id;
    const runPersona = (await db.insertInto("quality_runs").values({ kind: "persona", ref_id: persona, pair: "ru-ko", commit_sha: "abc123" } as never).returning("id").executeTakeFirstOrThrow()).id;
    const item = (
      await db
        .insertInto("quality_items")
        .values({ run_id: run, position: 0, title: "Т", src_text: "с", out_text: "о", lang_from: "ru", lang_to: "ko", focus_terms: json([{ term: "апа" }]) as never } as never)
        .returning("id")
        .executeTakeFirstOrThrow()
    ).id;
    const itemOfPersona = (await db.insertInto("quality_items").values({ run_id: runPersona, src_text: "с", out_text: "о", lang_from: "ru", lang_to: "ko" } as never).returning("id").executeTakeFirstOrThrow()).id;
    const items = await q().materialItems("ru", "ko", 100);
    expect(items.find((i) => i.id === item)).toMatchObject({ run_id: run, position: 0, title: "Т", src_text: "с", out_text: "о", lang_from: "ru", lang_to: "ko", focus_terms: [{ term: "апа" }] });
    expect(await q().materialItems("ru", "kk", 100)).toEqual([]);

    expect(await q().runsByIds([])).toEqual([]);
    expect(await q().textsByIds([])).toEqual([]);
    expect(await q().personasByIds([])).toEqual([]);
    const runs = await q().runsByIds([run, runPersona]);
    expect(runs.find((r) => r.id === run)).toEqual({ id: run, kind: "text", ref_id: text }); // commit_sha NULL → поля нет
    expect(runs.find((r) => r.id === runPersona)).toMatchObject({ commit_sha: "abc123" });
    const texts = await q().textsByIds([text, textNoPersona]);
    expect(texts.find((t) => t.id === text)).toMatchObject({ event: "свадьба", nuance_tags: ["kinship"], persona_id: persona });
    expect(texts.find((t) => t.id === textNoPersona)).not.toHaveProperty("persona_id");
    expect(await q().personasByIds([persona])).toEqual([{ id: persona, name: "Тётя Аня", bio: "биография" }]);

    expect(await q().textIdOfItem(item)).toBe(text);
    expect(await q().textIdOfItem(itemOfPersona)).toBeNull(); // прогон личности — не текст
    expect(await q().textIdOfItem(randomUUID())).toBeNull();
  });
});
