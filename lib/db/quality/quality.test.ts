// А3-8: область quality — контрактные тесты «память = Kysely (PGlite)» для QualityRepo (банк проверок) и DigestRepo (разбор
// отзывов); отдельно — счётчики карточек по review_*, запасной путь до миграции #477, атомарность сида, выбор адаптера.
// Все миграции прогоняются в PGlite, значения читаются теми же парсерами, что в pg (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryDigestRepo, type DigestRepo } from "@/lib/quality/digest-repo";
import type { FindingDraft } from "@/lib/quality/findings";
import { MemoryQualityRepo, type NewItem, type NewPersona, type NewRun, type NewText, type QualityRepo } from "@/lib/quality/repo";
import { json, type Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { SqlQualityRepo } from "./bank-sql";
import { SqlDigestRepo } from "./digest-sql";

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

const persona = (n: string, o: Partial<NewPersona> = {}): NewPersona => ({ pair: "ru-kk", pack: "general", name: n, bio: `Био ${n}`, speech_style: "", tags: ["a", "b"], source: "manual", ...o });
const text = (n: string, o: Partial<NewText> = {}): NewText => ({
  pair: "ru-kk",
  persona_id: null,
  event: "ev",
  text_src: `Это достаточно длинный текст для банка проверок: ${n}`,
  nuance_tags: ["t1"],
  focus_terms: ["слово"],
  source: "manual",
  ...o,
});
const run = (ref: string, o: Partial<NewRun> = {}): NewRun => ({
  kind: "persona",
  ref_id: ref,
  pair: "ru-kk",
  commit_sha: "abc123",
  prompt_versions: { edit: "v1" },
  models: { routes: {}, used: {} } as NewRun["models"],
  env: "staging",
  status: "ok",
  calls: 3,
  cost_usd: 0.125,
  error: null,
  batch: null,
  ...o,
});
const item = (pos: number): NewItem => ({ position: pos, title: `Т${pos}`, src_text: "исходник", out_text: "результат", lang_from: "ru", lang_to: "kk", step: "translate", focus_terms: [{ src: "слово" }] });

async function clearBank() {
  for (const t of ["review_feedback", "review_items", "review_links", "quality_items", "quality_runs", "quality_texts", "quality_personas"] as const) await db.deleteFrom(t).execute();
}

function bankContract(name: string, make: () => Promise<QualityRepo>) {
  describe(`QualityRepo: ${name}`, () => {
    it("личности и тексты: добавление, фильтр по паре, значения по умолчанию", async () => {
      const s = await make();
      const p = await s.addPersona(persona("Айгуль"));
      await s.addPersona(persona("Ким", { pair: "ru-ko" }));
      expect(p).toMatchObject({ pair: "ru-kk", name: "Айгуль", status: "new", seed_key: null, tags: ["a", "b"] });
      expect(typeof p.id).toBe("string");
      expect((await s.personas("ru-kk")).map((x) => x.name)).toEqual(["Айгуль"]);
      expect((await s.personas()).length).toBe(2);
      const t = await s.addText(text("один", { persona_id: p.id }));
      expect(t).toMatchObject({ persona_id: p.id, status: "new", focus_terms: ["слово"] });
      expect((await s.texts("ru-kk")).map((x) => x.id)).toEqual([t.id]);
      expect(await s.texts("ru-ko")).toEqual([]);
    });

    it("setStatus: по списку id, onlyFrom ограничивает исходный статус, пустой список — ничего", async () => {
      const s = await make();
      const a = await s.addPersona(persona("А"));
      const b = await s.addPersona(persona("Б"));
      await s.setStatus("persona", [a.id, b.id], "active");
      await s.setStatus("persona", [a.id], "archived", "new"); // а уже active — не трогаем
      await s.setStatus("persona", [b.id], "archived", "active");
      await s.setStatus("persona", [], "archived");
      const by = Object.fromEntries((await s.personas()).map((x) => [x.name, x.status]));
      expect(by).toEqual({ А: "active", Б: "archived" });
      const t = await s.addText(text("т"));
      await s.setStatus("text", [t.id], "active");
      expect((await s.texts())[0]!.status).toBe("active");
    });

    it("сид: новые строки добавляются, существующие (в том числе архив) не трогаются, повтор — ноль", async () => {
      const s = await make();
      const first = await s.upsertSeed([persona("С1", { seed_key: "p:1", source: "seed" })], [text("с1", { seed_key: "t:1", source: "seed" })]);
      expect(first).toEqual({ personas: 1, texts: 1 });
      const [p] = await s.personas();
      await s.setStatus("persona", [p!.id], "archived");
      const again = await s.upsertSeed(
        [persona("С1 новое имя", { seed_key: "p:1", source: "seed" }), persona("С2", { seed_key: "p:2", source: "seed" })],
        [text("с1", { seed_key: "t:1", source: "seed" })],
      );
      expect(again).toEqual({ personas: 1, texts: 0 });
      const rows = await s.personas();
      expect(rows.find((r) => r.seed_key === "p:1")).toMatchObject({ name: "С1", status: "archived" });
      expect(await s.upsertSeed([], [])).toEqual({ personas: 0, texts: 0 });
    });

    it("прогон: addRun с строками, runs — по паре и лимиту, cost_usd — число, runSpendSince — сумма за период", async () => {
      const s = await make();
      const ref = randomUUID();
      const r1 = await s.addRun(run(ref, { cost_usd: 0.125 }), [item(0), item(1)]);
      expect(r1).toMatchObject({ ref_id: ref, calls: 3, cost_usd: 0.125, prompt_versions: { edit: "v1" } });
      await s.addRun(run(ref, { cost_usd: 0.5, status: "error" }), []);
      await s.addRun(run(randomUUID(), { pair: "ru-ko" }), []);
      expect((await s.runs("ru-kk")).length).toBe(2);
      expect((await s.runs("ru-kk", 1)).length).toBe(1);
      expect(typeof (await s.runs("ru-kk"))[0]!.cost_usd).toBe("number");
      const day = new Date(Date.now() - 86_400_000);
      expect(await s.runSpendSince(day)).toBeCloseTo(0.125 + 0.5 + 0.125, 6);
      expect(await s.runSpendSince(new Date(Date.now() + 60_000))).toBe(0);
    });

    it("счётчики карточек: прогоны без ошибок и время последнего", async () => {
      const s = await make();
      const ref = randomUUID();
      await s.addRun(run(ref), []);
      await s.addRun(run(ref, { status: "error" }), []);
      const c = (await s.counters("ru-kk")).get(ref)!;
      expect(c.runs).toBe(1);
      expect(c.links).toBe(0);
      expect(c.reviewed).toBe(0);
      expect(c.avg).toBeNull();
      expect(c.lastRunAt).toBeTruthy();
      expect((await s.counters("ru-ko")).size).toBe(0);
    });

    it("reviewItemCards: пустой список и неизвестные id — пусто", async () => {
      const s = await make();
      expect((await s.reviewItemCards([])).size).toBe(0);
      expect((await s.reviewItemCards([randomUUID()])).size).toBe(0);
    });
  });
}

bankContract("память", async () => new MemoryQualityRepo());
bankContract("Kysely (PGlite)", async () => {
  await clearBank();
  return new SqlQualityRepo(db);
});

describe("SqlQualityRepo: особенности пути SQL", () => {
  it("счётчики по ссылкам: links, reviewed (без «пропущено»), средняя оценка; карточка ссылки → банк", async () => {
    await clearBank();
    const s = new SqlQualityRepo(db);
    const p = await s.addPersona(persona("Карточка"));
    const r = await s.addRun(run(p.id), [item(0), item(1)]);
    const qItems = await db.selectFrom("quality_items").select("id").where("run_id", "=", r.id).orderBy("position").execute();
    const link = await db
      .insertInto("review_links")
      .values({ token_hash: randomUUID(), pair: "ru-kk", reviewer_label: "А. К.", items_set: "bank", expires_at: new Date(Date.now() + 86_400_000).toISOString() })
      .returning("id")
      .executeTakeFirstOrThrow();
    const mkReview = async (position: number, ref: string) =>
      (
        await db
          .insertInto("review_items")
          .values({ link_id: link.id, position, kind: "chapter", source_lang: "ru", target_lang: "kk", source_text: "x", model_text: "y", persona: "bank:general", item_ref: ref })
          .returning("id")
          .executeTakeFirstOrThrow()
      ).id;
    const ri0 = await mkReview(0, qItems[0]!.id);
    const ri1 = await mkReview(1, qItems[1]!.id);
    await db.insertInto("review_feedback").values({ item_id: ri0, paragraph: -1, ratings: json({ meaning: 5, grammar: 3 }) as never }).execute();
    await db.insertInto("review_feedback").values({ item_id: ri1, paragraph: -1, skipped: true }).execute();
    const c = (await s.counters("ru-kk")).get(p.id)!;
    expect(c).toMatchObject({ runs: 1, links: 1, reviewed: 1, avg: 4 });
    const cards = await s.reviewItemCards([ri0, ri1, ri0]);
    expect(Object.fromEntries(cards)).toEqual({ [ri0]: p.id, [ri1]: p.id });
  });

  it("ошибки — с именем таблицы; дубль seed_key вне сида — ошибка вставки", async () => {
    await clearBank();
    const s = new SqlQualityRepo(db);
    await s.addPersona(persona("Д1", { seed_key: "dup" }));
    await expect(s.addPersona(persona("Д2", { seed_key: "dup" }))).rejects.toThrow(/^quality_personas: /);
    await expect(s.addText(text("плохой", { text_src: "коротко" }))).rejects.toThrow(/^quality_texts: /);
  });

  it("работает внутри чужой транзакции: откат отменяет запись", async () => {
    await clearBank();
    const { withTx } = await import("../sql/core");
    await expect(
      withTx(db, async (tx) => {
        await new SqlQualityRepo(tx).addPersona(persona("Откат"));
        throw new Error("откат");
      }),
    ).rejects.toThrow("откат");
    expect(await new SqlQualityRepo(db).personas()).toEqual([]);
  });
});

// ------------------------------------------------------------------ разбор отзывов

const FB1 = randomUUID();
const FB2 = randomUUID();
const draft = (fp: string, o: Partial<FindingDraft> = {}): FindingDraft => ({
  feedback_id: null,
  feedback_ids: [FB1],
  item_ids: [],
  link_ids: [],
  pair: "ru-kk",
  component: "prompt",
  severity: "minor",
  summary: `Находка ${fp}`,
  evidence: [{ kind: "term", before: "а", after: "б", item_id: randomUUID(), link_id: randomUUID(), feedback_id: null, reviewer: "А. К.", reviewed_at: "2026-12-09T10:00:00.000Z" }],
  fix: { kind: "none", rule: "", src: "", wrong: "", right: "" },
  fingerprint: fp,
  count: 1,
  digest_id: null,
  decision: null,
  ...o,
});

async function clearDigest() {
  for (const t of ["quality_digest_items", "quality_findings", "quality_proposals", "quality_digests"] as const) await db.deleteFrom(t).execute();
  await db.deleteFrom("ai_usage").where("step", "=", "quality_analyze").execute();
}

/** Настоящий текст ссылки: quality_digest_items.item_id — внешний ключ на review_items. */
async function reviewItemId(): Promise<string> {
  const link = await db
    .insertInto("review_links")
    .values({ token_hash: randomUUID(), pair: "ru-kk", reviewer_label: "А. К.", items_set: "bank", expires_at: new Date(Date.now() + 86_400_000).toISOString() })
    .returning("id")
    .executeTakeFirstOrThrow();
  const row = await db
    .insertInto("review_items")
    .values({ link_id: link.id, position: 0, kind: "chapter", source_lang: "ru", target_lang: "kk", source_text: "s", model_text: "m", persona: "p" })
    .returning("id")
    .executeTakeFirstOrThrow();
  return row.id;
}

function digestContract(name: string, make: () => Promise<DigestRepo>) {
  describe(`DigestRepo: ${name}`, () => {
    it("находки: вставка, фильтры, обновление и статусы пачкой", async () => {
      const s = await make();
      const rows = await s.insertFindings([draft("f1"), draft("f2", { component: "glossary" }), draft("f3", { pair: "ru-ko" })]);
      expect(rows.length).toBe(3);
      expect(rows[0]).toMatchObject({ status: "new", proposal_id: null, count: 1, feedback_ids: [FB1] });
      expect(await s.insertFindings([])).toEqual([]);
      expect((await s.findings({ pair: "ru-kk" })).length).toBe(2);
      expect((await s.findings({ component: "glossary" })).map((f) => f.fingerprint)).toEqual(["f2"]);
      expect((await s.findings({ fingerprints: ["f1", "f3"] })).length).toBe(2);
      const f1 = rows.find((r) => r.fingerprint === "f1")!;
      await s.updateFinding(f1.id, { count: 4, severity: "major", fix: { kind: "glossary", rule: "r", src: "с", wrong: "н", right: "в" } });
      const got = (await s.findings({ ids: [f1.id] }))[0]!;
      expect(got).toMatchObject({ count: 4, severity: "major", fix: { kind: "glossary", right: "в" } });
      await s.setFindingStatus(rows.map((r) => r.id), "proposed", null);
      expect((await s.findings({ statuses: ["proposed"] })).length).toBe(3);
      expect((await s.findings({ statuses: ["new", "accepted"] })).length).toBe(0);
      await s.setFindingStatus([f1.id], "dismissed");
      expect((await s.findings({ statuses: ["dismissed"] })).map((f) => f.id)).toEqual([f1.id]);
      expect((await s.findings({ ids: [f1.id] }))[0]!.proposal_id).toBeNull();
    });

    it("разбор: старт, второй старт пока идёт — null, finish, список, расход ai_usage", async () => {
      const s = await make();
      const d = await s.startDigest("cron");
      expect(d).toMatchObject({ trigger: "cron", status: "running", cost_usd: 0, proposed: [], finished_at: null });
      expect(await s.startDigest("button")).toBeNull();
      await s.finishDigest(d!.id, { status: "ok", items_seen: 5, cost_usd: 0.25, proposed: [{ pair: "ru-kk", component: "prompt", count: 2 }] });
      const list = await s.digests();
      expect(list[0]).toMatchObject({ id: d!.id, status: "ok", items_seen: 5, cost_usd: 0.25, proposed: [{ pair: "ru-kk", component: "prompt", count: 2 }] });
      expect(list[0]!.finished_at).toBeTruthy();
      expect(await s.startDigest("button")).not.toBeNull(); // прежний завершён
      expect(await s.spentSince(new Date(Date.now() - 3_600_000))).toBeGreaterThanOrEqual(0);
    });

    it("предложения: добавление, обновление, список по паре и лимиту", async () => {
      const s = await make();
      const p = await s.addProposal({ pair: "ru-kk", findings: [FB1, FB2], components: ["prompt"], summary: "сводка", trigger: "button" });
      expect(p).toMatchObject({ pair: "ru-kk", status: "draft", findings: [FB1, FB2], files: [], issues: [], pr_number: null });
      await s.updateProposal(p.id, { branch: "quality/x", pr_number: 7, pr_url: "u", files: ["f.md"], issues: [3, 4], status: "eval" });
      await s.addProposal({ pair: "ru-ko", findings: [], components: [], summary: "", trigger: "auto" });
      const got = (await s.proposals({ pair: "ru-kk" }))[0]!;
      expect(got).toMatchObject({ id: p.id, branch: "quality/x", pr_number: 7, files: ["f.md"], issues: [3, 4], status: "eval" });
      expect((await s.proposals()).length).toBe(2);
      expect((await s.proposals({ limit: 1 })).length).toBe(1);
    });

    it("предложения (#1025): фильтр по статусам только если он непустой; карточка по id; статус и причина отказа; пустой патч — не запрос", async () => {
      const s = await make();
      const p1 = await s.addProposal({ pair: "ru-xx", findings: [FB1], components: ["prompt"], summary: "s", trigger: "button" });
      const p2 = await s.addProposal({ pair: "ru-xx", findings: [FB2], components: [], summary: "s", trigger: "auto", status: "rejected" });
      expect((await s.proposals({ pair: "ru-xx", limit: 10 })).map((p) => p.id).sort()).toEqual([p1.id, p2.id].sort());
      expect((await s.proposals({ pair: "ru-xx", statuses: [], limit: 10 })).length).toBe(2); // пустой фильтр = без фильтра
      expect((await s.proposals({ pair: "ru-xx", statuses: ["rejected"], limit: 10 })).map((p) => p.id)).toEqual([p2.id]);
      expect((await s.proposals({ pair: "ru-xx", statuses: ["draft", "eval"] })).map((p) => p.id)).toEqual([p1.id]);
      const one = (await s.proposal(p1.id))!;
      expect(one).toMatchObject({ id: p1.id, pair: "ru-xx", findings: [FB1], status: "draft", reject_reason: null, error: null, pr_number: null });
      expect(await s.proposal(randomUUID())).toBeNull();

      await s.updateProposal(p1.id, {});
      await s.updateProposal(p1.id, { status: "rejected", reject_reason: "не то", error: undefined });
      expect(await s.proposal(p1.id)).toMatchObject({ status: "rejected", reject_reason: "не то", error: null });
    });

    it("находки отклонённого предложения (#388, #1025): releaseFindings трогает только ещё привязанные к этому предложению", async () => {
      const s = await make();
      const p1 = await s.addProposal({ pair: "ru-kk", findings: [], components: [], summary: "s", trigger: "button" });
      const p2 = await s.addProposal({ pair: "ru-kk", findings: [], components: [], summary: "s", trigger: "button" });
      const [f1, f2, f3] = await s.insertFindings([draft("r1"), draft("r2"), draft("r3")]);
      await s.setFindingStatus([f1!.id, f3!.id], "proposed", p1.id);
      await s.setFindingStatus([f2!.id], "proposed", p2.id);
      expect(await s.releaseFindings([], p1.id, { status: "new", proposal_id: null })).toBe(0);
      expect(await s.releaseFindings([f1!.id, f2!.id], p1.id, { status: "new", proposal_id: null })).toBe(1); // f2 — другого предложения
      const after = async (id: string) => (await s.findings({ ids: [id] }))[0]!;
      expect(await after(f1!.id)).toMatchObject({ status: "new", proposal_id: null });
      expect(await after(f2!.id)).toMatchObject({ status: "proposed", proposal_id: p2.id });
      expect(await s.releaseFindings([f3!.id], p1.id, { status: "dismissed" })).toBe(1); // proposal_id остаётся
      expect(await after(f3!.id)).toMatchObject({ status: "dismissed", proposal_id: p1.id });
      expect(await s.releaseFindings([f3!.id], randomUUID(), { status: "new", proposal_id: null })).toBe(0); // чужое предложение
    });

    it("отзывы: «видел» хранит отметку; markSeen обновляет по item_id", async () => {
      const s = await make();
      const dig = await s.startDigest("cron");
      const item = await reviewItemId();
      await s.markSeen([]);
      expect((await s.seen([item])).size).toBe(0);
      const seenAt = "2026-12-09T10:00:00.000Z";
      await s.markSeen([{ item_id: item, feedback_at: seenAt, digest_id: dig!.id, findings: 1 }]);
      const later = "2026-12-10T11:00:00.000Z";
      await s.markSeen([{ item_id: item, feedback_at: later, digest_id: dig!.id, findings: 2 }]);
      expect(Date.parse((await s.seen([item])).get(item)!)).toBe(Date.parse(later));
    });
  });
}

digestContract("память", async () => new MemoryDigestRepo());
digestContract("Kysely (PGlite)", async () => {
  await clearDigest();
  return new SqlDigestRepo(db);
});

describe("SqlDigestRepo: особенности пути SQL", () => {
  it("reviewUnits: ссылки с отзывами, фильтр по ссылке; тексты без отзывов не попадают", async () => {
    await clearBank();
    const mkLink = async (label: string) =>
      (
        await db
          .insertInto("review_links")
          .values({ token_hash: randomUUID(), pair: "ru-kk", reviewer_label: label, items_set: "bank", expires_at: new Date(Date.now() + 86_400_000).toISOString() })
          .returning("id")
          .executeTakeFirstOrThrow()
      ).id;
    const l1 = await mkLink("А. К.");
    const l2 = await mkLink("Б. Н.");
    const mkItem = async (link: string, position: number) =>
      (
        await db
          .insertInto("review_items")
          .values({ link_id: link, position, kind: "chapter", source_lang: "ru", target_lang: "kk", source_text: "s", model_text: "m", persona: "p", focus_terms: json([{ term: "т" }]) as never })
          .returning("id")
          .executeTakeFirstOrThrow()
      ).id;
    const i1 = await mkItem(l1, 0);
    await mkItem(l1, 1); // без отзыва
    const i2 = await mkItem(l2, 0);
    await db.insertInto("review_feedback").values({ item_id: i1, paragraph: 0, edited_text: "правка", ratings: json({ meaning: 4 }) as never, comment: "к" }).execute();
    await db.insertInto("review_feedback").values({ item_id: i2, paragraph: -1, skipped: true }).execute();
    const s = new SqlDigestRepo(db);
    const all = await s.reviewUnits();
    expect(all.map((u) => u.item.id).sort()).toEqual([i1, i2].sort());
    const u1 = all.find((u) => u.item.id === i1)!;
    expect(u1.link).toEqual({ id: l1, pair: "ru-kk", reviewer_label: "А. К." });
    expect(u1.item.focus_terms).toEqual([{ term: "т" }]);
    expect(u1.feedback[0]).toMatchObject({ item_id: i1, paragraph: 0, edited_text: "правка", ratings: { meaning: 4 }, comment: "к", skipped: false });
    expect((await s.reviewUnits({ linkId: l2 })).map((u) => u.item.id)).toEqual([i2]);
    expect(await s.reviewUnits({ linkId: randomUUID() })).toEqual([]);
  });

  it("зависший разбор (старше 3 мин) закрывается ошибкой, и новый стартует", async () => {
    await clearDigest();
    const s = new SqlDigestRepo(db);
    const old = await db
      .insertInto("quality_digests")
      .values({ trigger: "cron", started_at: new Date(Date.now() - 10 * 60_000).toISOString() })
      .returning("id")
      .executeTakeFirstOrThrow();
    const d = await s.startDigest("button");
    expect(d).not.toBeNull();
    const closed = await db.selectFrom("quality_digests").select(["status", "error", "finished_at"]).where("id", "=", old.id).executeTakeFirstOrThrow();
    expect(closed.status).toBe("error");
    expect(closed.error).toMatch(/разбор не завершился/);
    expect(closed.finished_at).toBeTruthy();
  });

  it("решение (jsonb decision): пишется объектом, null — настоящий NULL, не JSON null", async () => {
    await clearDigest();
    const s = new SqlDigestRepo(db);
    const [f] = await s.insertFindings([draft("dec")]);
    await s.updateFinding(f!.id, { status: "accepted", decision: { kind: "accept", at: "2026-12-10T00:00:00.000Z" } as never });
    expect((await s.findings({ ids: [f!.id] }))[0]).toMatchObject({ status: "accepted", decision: { kind: "accept" } });
    await s.updateFinding(f!.id, { decision: null });
    const raw = await db.selectFrom("quality_findings").select("decision").where("id", "=", f!.id).executeTakeFirstOrThrow();
    expect(raw.decision).toBeNull();
    const nullRow = await pg.query<{ is_sql_null: boolean }>("select decision is null as is_sql_null from quality_findings where id = $1", [f!.id]);
    expect(nullRow.rows[0]!.is_sql_null).toBe(true);
    await s.updateFinding(f!.id, {}); // пустой патч — не запрос
  });

  it("ошибки — «<таблица>: …» с кодом базы у находок", async () => {
    await clearDigest();
    const s = new SqlDigestRepo(db);
    await expect(s.insertFindings([draft("x", { pair: "плохая пара" })])).rejects.toMatchObject({ code: "23514", message: expect.stringMatching(/^quality_findings: /) });
    const p = await s.addProposal({ pair: "ru-kk", findings: [], components: [], summary: "", trigger: "button" });
    await expect(s.updateProposal(p.id, { status: "нет такого" as never })).rejects.toThrow(/^quality_proposals: /);
  });

  it("расход разбора: считает только шаг quality_analyze с момента since; cost_usd numeric → число", async () => {
    await clearDigest();
    const s = new SqlDigestRepo(db);
    await db.insertInto("ai_usage").values({ step: "quality_analyze", provider: "gemini", model: "m", status: "ok", cost_usd: "0.0125" }).execute();
    await db.insertInto("ai_usage").values({ step: "quality_analyze", provider: "gemini", model: "m", status: "ok", cost_usd: 0.5 }).execute();
    await db.insertInto("ai_usage").values({ step: "edit", provider: "gemini", model: "m", status: "ok", cost_usd: 9 }).execute();
    expect(await s.spentSince(new Date(Date.now() - 60_000))).toBeCloseTo(0.5125, 6);
    expect(await s.spentSince(new Date(Date.now() + 60_000))).toBe(0);
  });

  // последним в файле: убирает колонку decision, как в базе до миграции #477 (дальше тесты файла её не используют)
  it("база до миграции #477 (нет колонки decision): чтение, вставка и решение идут запасным путём", async () => {
    await clearDigest();
    const s = new SqlDigestRepo(db);
    await pg.exec("alter table quality_findings drop column decision; alter table quality_findings drop constraint if exists quality_findings_status_check; alter table quality_findings add constraint quality_findings_status_check check (status in ('new','proposed','dismissed'))");
    const [f] = await s.insertFindings([draft("legacy", { decision: null })].map(({ decision: _d, ...rest }) => rest as FindingDraft));
    expect(f).toMatchObject({ fingerprint: "legacy", status: "new" });
    expect((await s.findings({ pair: "ru-kk" }))[0]!.fingerprint).toBe("legacy");
    // «принято» до миграции = new, решение — в fix.decision
    await s.updateFinding(f!.id, { status: "accepted", decision: { kind: "accept", at: "2026-12-10T00:00:00.000Z" } as never, fix: { kind: "none", rule: "", src: "", wrong: "", right: "" } });
    const back = (await s.findings({ ids: [f!.id] }))[0]!;
    expect(back.status).toBe("new");
    expect((back.fix as { decision?: { kind: string } }).decision?.kind).toBe("accept");
  });
});

// ------------------------------------------------------------------ выбор адаптера

describe("qualityRepoOrNull() / digestRepoOrNull(): выбор адаптера", () => {
  const savedEnv = { ...process.env };
  afterEach(() => {
    process.env = { ...savedEnv };
    vi.resetModules();
  });

  async function pick(env: Record<string, string | undefined>) {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
    Object.assign(process.env, env);
    vi.resetModules();
    const m = await import("./index");
    return { bank: m.qualityRepoOrNull()?.constructor.name ?? null, digest: m.digestRepoOrNull()?.constructor.name ?? null };
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toEqual({ bank: "SqlQualityRepo", digest: "SqlDigestRepo" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toEqual({ bank: "SupabaseQualityRepo", digest: "SupabaseDigestRepo" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toEqual({ bank: null, digest: null });
  });

  it("В1: Production и e2e «как в проде» (quality: prod true) — Kysely с DATABASE_URL, без него — supabase-js", async () => {
    const sql = { bank: "SqlQualityRepo", digest: "SqlDigestRepo" };
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toEqual(sql);
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toEqual(sql);
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toEqual(sql);
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toEqual({ bank: "SupabaseQualityRepo", digest: "SupabaseDigestRepo" });
  });
});

