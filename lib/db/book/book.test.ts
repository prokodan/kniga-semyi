// А3-5: область book — контрактные тесты «память = Kysely (PGlite)» на все операции BookRepo; очередь chapter_refresh —
// память = Kysely (транзакции) = прежние SQL-функции (rpc) на одном сценарии; ловушки §3 (numeric, jsonb NULL, пустой in (),
// undefined в патче, origin правки через request.headers, set_updated_at); помощники xactLock / requestHeaders; выбор адаптера.
// Все миграции прогоняются в PGlite, значения читаются теми же парсерами, что в pg (docs/REPOSITORY.md §3).
import { AKNC } from "@/lib/centers/ids";
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { memoryRefreshStore, REFRESH_CEILING_MS, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, REFRESH_WINDOW_MS, type RefreshKey, type RefreshReason, type RefreshRow, type RefreshStore } from "@/lib/book/assemble/refresh-core";
import type { BookChapter, LifeBlock } from "@/lib/types";
import { json, requestHeaders, withTx, xactLock, type Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { MemoryBookRepo } from "./memory";
import { mergeReasons, SqlRefreshStore } from "./refresh-sql";
import { SqlBookRepo } from "./sql";
import type { BookRepo } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 90_000);
afterAll(async () => {
  await pg.close();
});

type Row = Record<string, unknown>;
const T0 = Date.parse("2026-12-01T10:00:00.000Z");
const at = (s: number) => new Date(T0 + s * 1000).toISOString();

const JSON_COLS: Record<string, string[]> = {
  stories: ["facts", "followups", "deferred_followup", "touched", "fragments", "audio_parts", "asr_unsure"],
  sessions: ["state"],
  book_chapters: ["captions", "scores", "checks", "gaps", "review"],
  books: ["cover"],
  app_settings: ["value"],
};

/** Одна и та же строка — в память и в PGlite (jsonb — через json(), null в jsonb — SQL NULL). */
async function seed(m: MemoryBookRepo, table: keyof MemoryBookRepo["t"], row: Row) {
  if (table === "stories") m.addStory(structuredClone(row) as never);
  else m.t[table].push(structuredClone(row));
  const v = Object.fromEntries(Object.entries(row).map(([k, x]) => [k, (JSON_COLS[table] ?? []).includes(k) && x !== null ? json(x) : x]));
  await db.insertInto(table as never).values(v as never).execute();
}

function story(o: Row & { id: string; family_id: string; storyteller_id: string }): Row {
  return {
    session_id: null,
    parent_story_id: null,
    question_id: null,
    block: null,
    audio_url: null,
    duration_sec: null,
    transcript: null,
    text_ru: null,
    text_ko: null,
    title: null,
    title_ko: null,
    quote: null,
    quote_ko: null,
    facts: [],
    followups: [],
    status: "ready",
    error: null,
    sort_order: null,
    kick_attempts: 0,
    deferred_followup: null,
    step_started_at: null,
    addition_pending: false,
    question_text: null,
    touched: null,
    fragments: null,
    audio_parts: null,
    transcript_live: null,
    asr_unsure: null,
    created_at: at(0),
    updated_at: at(0),
    ...o,
  };
}

/** Мир одной семьи: семья киоска, рассказчик, рассказы, уточнения, тексты, древо, сессии, главы, книга. */
async function world() {
  const m = new MemoryBookRepo();
  m.clock = () => at(500);
  const F = randomUUID();
  const F2 = randomUUID();
  const ST = randomUUID();
  const ST2 = randomUUID();
  const S = { roots1: randomUUID(), roots2: randomUUID(), kid1: randomUUID(), kid2: randomUUID(), skip: randomUUID(), youth: randomUUID(), draft: randomUUID(), touched: randomUUID() };
  const E = { self: randomUUID(), mom: randomUUID(), dad: randomUUID(), auto: randomUUID() };
  const SES = randomUUID();
  await seed(m, "families", { id: F, name: "Семья А", source: "kiosk", labs: ["lang_kk"], book_langs: ["ru", "kk"], culture_packs: ["koryo"], access_token: null });
  await seed(m, "families", { id: F2, name: "Семья Б", source: "family", labs: [], book_langs: ["ru", "ko"], culture_packs: [], access_token: null });
  await seed(m, "family_entities", { id: E.self, family_id: F, kind: "person", name_ru: "Анна", name_ko: null, name_kk: null, description: "рассказчица", story_ids: [], source: "auto", updated_at: at(1), birth_year: 1948, death_year: null, gender: "f", same_as: null, photo_url: null, birth_place: null });
  await seed(m, "family_entities", { id: E.mom, family_id: F, kind: "person", name_ru: "Мария", name_ko: null, name_kk: null, description: null, story_ids: [], source: "family", updated_at: at(1), birth_year: null, death_year: null, gender: "f", same_as: null, photo_url: null, birth_place: null });
  await seed(m, "family_entities", { id: E.dad, family_id: F, kind: "person", name_ru: "Пётр", name_ko: null, name_kk: null, description: null, story_ids: [], source: "auto", updated_at: at(1), birth_year: null, death_year: null, gender: "m", same_as: null, photo_url: null, birth_place: null });
  await seed(m, "family_entities", { id: E.auto, family_id: F, kind: "place", name_ru: "Уштобе", name_ko: null, name_kk: null, description: "город", story_ids: [], source: "auto", updated_at: at(1), birth_year: null, death_year: null, gender: null, same_as: E.self, photo_url: null, birth_place: null });
  await seed(m, "family_relations", { id: randomUUID(), family_id: F, from_entity_id: E.mom, to_entity_id: E.self, kind: "parent", source: "family", created_at: at(1) });
  await seed(m, "family_relations", { id: randomUUID(), family_id: F, from_entity_id: E.dad, to_entity_id: E.self, kind: "parent", source: "auto", created_at: at(1) });
  const teller = { family_id: F, name: "Анна", name_ko: null, birth_year: 1948, death_year: null, birth_place: "Уштобе", photo_url: null, consent_audio_url: null, consent_at: null, spoken_langs: ["ru"], entity_id: E.self, gender: null };
  await seed(m, "storytellers", { id: ST, ...teller, created_at: at(2), updated_at: at(2) });
  await seed(m, "storytellers", { id: ST2, ...teller, name: "Борис", entity_id: null, gender: "m", created_at: at(3), updated_at: at(3) });
  await seed(m, "sessions", { id: SES, family_id: F, storyteller_id: ST, mode: "kiosk", volunteer_id: null, state: { skipped_question_ids: ["q-r2"] }, started_at: at(4), ended_at: null });
  await seed(m, "sessions", { id: randomUUID(), family_id: F, storyteller_id: ST2, mode: "kiosk", volunteer_id: null, state: { skipped_question_ids: ["q-x"] }, started_at: at(5), ended_at: null });
  await seed(m, "sessions", { id: randomUUID(), family_id: F, storyteller_id: ST, mode: "kiosk", volunteer_id: null, state: {}, started_at: at(6), ended_at: null });
  const base = { family_id: F, storyteller_id: ST };
  await seed(m, "stories", story({ id: S.roots1, ...base, session_id: SES, question_id: "q-r1", block: "roots", audio_url: "f/a.m4a", duration_sec: 12.5, transcript: "мама", text_ru: "Мама пекла хлеб.", title: "Хлеб", quote: "хлеб", text_ko: "빵", facts: [{ kind: "person", value: "мама" }], followups: [{ question: "Как звали?", answer: "Мария" }], touched: [{ item: "Y1", quote: { start: 0, end: 4 } }], created_at: at(10), updated_at: at(40) }));
  await seed(m, "stories", story({ id: S.roots2, ...base, question_id: "q-r2", block: "roots", text_ru: "Папа работал.", title: "Работа", created_at: at(11), updated_at: at(41) }));
  await seed(m, "stories", story({ id: S.kid1, ...base, parent_story_id: S.roots1, audio_url: "f/b.m4a", duration_sec: 3, transcript: "Мария", status: "ready", audio_parts: [{ audio_url: "f/b1.m4a", duration_sec: 1.5 }], created_at: at(13), updated_at: at(13) }));
  await seed(m, "stories", story({ id: S.kid2, ...base, parent_story_id: S.roots1, audio_url: "f/c.m4a", duration_sec: 2.25, transcript: "да", status: "ready", created_at: at(12), updated_at: at(12) }));
  await seed(m, "stories", story({ id: S.skip, ...base, parent_story_id: S.roots1, audio_url: "f/d.m4a", status: "skipped", created_at: at(14), updated_at: at(14) }));
  await seed(m, "stories", story({ id: S.youth, ...base, question_id: "q-y1", block: "youth", text_ru: "Школа.", status: "editing", created_at: at(15), updated_at: at(15) }));
  await seed(m, "stories", story({ id: S.draft, family_id: F, storyteller_id: ST2, question_id: "q-d", block: "love", text_ru: "Встреча.", title: "Встреча", created_at: at(16), updated_at: at(16) }));
  await seed(m, "stories", story({ id: S.touched, family_id: F, storyteller_id: ST2, block: null, status: "editing", touched: [], created_at: at(17), updated_at: at(17) }));
  return { m, sql: new SqlBookRepo(db), F, F2, ST, ST2, S, E, SES };
}

const both = async <T>(w: { m: BookRepo; sql: BookRepo }, run: (r: BookRepo) => Promise<T>) => [await run(w.m), await run(w.sql)] as const;
const sortBy = (k: string) => (xs: readonly unknown[]) => [...xs].sort((a, b) => String((a as Row)[k]).localeCompare(String((b as Row)[k])));
const drop = (keys: string[]) => (x: unknown) => Object.fromEntries(Object.entries(x as Row).filter(([k]) => !keys.includes(k)));
const sortJson = (xs: readonly unknown[]) => [...xs].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

describe("BookRepo: память = Kysely (PGlite)", () => {
  it("общее и глава: storyTexts, storyteller, story, familyBrief, voiceChildren", async () => {
    const w = await world();
    const [t1, t2] = await both(w, (r) => r.storyTexts([w.S.roots1, w.S.roots2, w.S.youth]));
    expect(sortJson(t2)).toEqual(sortJson(t1));
    expect(t2.length).toBe(4); // ru + ko первого, ru второго, ru «Школы»
    expect(await w.sql.storyTexts([])).toEqual([]);

    const [st1, st2] = await both(w, (r) => r.storyteller(w.ST));
    expect(st2).toEqual(st1);
    expect(await w.sql.storyteller(randomUUID())).toBeNull();

    const [s1, s2] = await both(w, (r) => r.story(w.S.roots1));
    expect(s2).toEqual(s1);
    expect(s2!.duration_sec).toBe(12.5); // numeric → число
    expect(await w.sql.story(randomUUID())).toBeNull();

    const [f1, f2] = await both(w, (r) => r.familyBrief(w.F));
    expect(f2).toEqual(f1);
    expect(f2).toEqual({ id: w.F, name: "Семья А", labs: ["lang_kk"] });

    const [v1, v2] = await both(w, (r) => r.voiceChildren(w.S.roots1));
    expect(v2).toEqual(v1);
    expect(v2.map((x) => x.duration_sec)).toEqual([2.25, 3]); // по времени записи, без skipped, numeric → число
  });

  it("#1959: familyManual — правки семьи всех глав, других полей и чужой семьи нет", async () => {
    const w = await world();
    const k = { familyId: w.F, storytellerId: w.ST, block: "roots" as LifeBlock };
    for (const r of [w.m, w.sql]) {
      await r.upsertChapter(k, "ru", { source_hash: "h1", status: "ready", text: "Глава" });
      await r.upsertChapter(k, "ko", { source_hash: "h1", status: "ready", text: "장" });
      await r.saveChapterManual(k, "ru", [{ paragraph: 0, text: "Глава семьи" }]);
    }
    const [a, b] = await both(w, (r) => r.familyManual(w.F));
    expect(sortJson(b)).toEqual(sortJson(a));
    expect(b.find((r) => r.lang === "ru")).toEqual({ storyteller_id: w.ST, block: "roots", lang: "ru", manual: [{ paragraph: 0, text: "Глава семьи" }] });
    expect(b.find((r) => r.lang === "ko")!.manual).toEqual([]);
    expect(await w.sql.familyManual(w.F2)).toEqual([]);
  });

  it("страница голоса и книги: chapterRows, bookFamily, readyBlockStories, readyStoriesIn, familyCtx", async () => {
    const w = await world();
    const k = { familyId: w.F, storytellerId: w.ST, block: "roots" as LifeBlock };
    for (const r of [w.m, w.sql]) {
      await r.upsertChapter(k, "ru", { source_hash: "h1", status: "ready", text: "Глава", captions: [{ paragraph: 0, text: "Мама", item: "R1" }], scores: { origin: "ru" } });
      await r.upsertChapter(k, "ko", { source_hash: "h1", status: "ready", text: "장" });
    }
    const strip = drop(["id", "created_at", "updated_at"]);
    const [c1, c2] = await both(w, (r) => r.chapterRows(w.F));
    expect(sortBy("lang")(c2).map(strip)).toEqual(sortBy("lang")(c1).map(strip));
    expect(await w.sql.chapterRows(w.F2)).toEqual([]);

    const [b1, b2] = await both(w, (r) => r.bookFamily(w.F));
    expect(b2).toEqual(b1);
    expect(b2).not.toHaveProperty("access_token"); // открытый токен не читаем

    const [r1, r2] = await both(w, (r) => r.readyBlockStories(w.F, w.ST, "roots"));
    expect(r2).toEqual(r1);
    expect(r2.map((s) => s.id)).toEqual([w.S.roots1, w.S.roots2]);

    const [i1, i2] = await both(w, (r) => r.readyStoriesIn(w.F, w.ST, [w.S.roots2, w.S.youth]));
    expect(i2).toEqual(i1);
    expect(i2.map((s) => s.id)).toEqual([w.S.roots2]); // «Школа» не готова
    expect(await w.sql.readyStoriesIn(w.F, w.ST, [])).toEqual([]); // пустой in () — без запроса

    const [x1, x2] = await both(w, (r) => r.familyCtx(w.F));
    expect(x2).toEqual(x1);
    expect(x2).toEqual({ labs: ["lang_kk"], source: "kiosk" });
    expect(await w.sql.familyCtx(randomUUID())).toBeNull();
  });

  it("книга: entityGender, firstStoryteller, readyBookStories, latestBook / saveBook, bookEntities", async () => {
    const w = await world();
    const [g1, g2] = await both(w, (r) => r.entityGender(w.F, w.E.self));
    expect([g1, g2]).toEqual(["f", "f"]);
    expect(await w.sql.entityGender(w.F, randomUUID())).toBeNull();

    const [t1, t2] = await both(w, (r) => r.firstStoryteller(w.F));
    expect(t2).toEqual(t1);
    expect(t2!.id).toBe(w.ST);
    const [ids1, ids2] = await both(w, (r) => r.storytellerIds(w.F));
    expect(ids2).toEqual(ids1);
    expect(ids2[0]).toBe(w.ST);
    expect(await w.sql.storytellerIds(randomUUID())).toEqual([]);

    const [s1, s2] = await both(w, (r) => r.readyBookStories(w.F));
    expect(sortBy("id")(s2)).toEqual(sortBy("id")(s1));
    expect(s2.map((s) => s.id).sort()).toEqual([w.S.roots1, w.S.roots2, w.S.draft].sort());

    expect(await w.sql.latestBook(w.F)).toBeNull();
    const strip = drop(["id", "created_at", "updated_at"]);
    const [n1, n2] = await both(w, (r) => r.saveBook(w.F, null, { status: "building", title: "Книга семьи: А", cover: { assembled: "sig" }, error: undefined }));
    expect(strip(n2)).toEqual(strip(n1));
    const [u1, u2] = await both(w, async (r) => r.saveBook(w.F, (await r.latestBook(w.F))!.id, { status: "ready", page_count: 12, built_at: at(60), pdf_url: "f/book.pdf" }));
    expect(strip(u2)).toEqual(strip(u1));
    expect(u2).toMatchObject({ status: "ready", page_count: 12, title: "Книга семьи: А", cover: { assembled: "sig" }, built_at: at(60) });
    const [l1, l2] = await both(w, (r) => r.latestBook(w.F));
    expect(strip(l2)).toEqual(strip(l1));
    await expect(w.sql.saveBook(w.F, randomUUID(), { status: "draft" })).rejects.toThrow(/^запись книги: /);

    const [e1, e2] = await both(w, (r) => r.bookEntities(w.F));
    expect(sortJson(e2)).toEqual(sortJson(e1));
    expect(e2).toHaveLength(4);
  });

  it("веха, анкета, модуль книги: completionStories / Sessions, parentEntities, storyRuTexts, centerFamilies", async () => {
    const w = await world();
    const [c1, c2] = await both(w, (r) => r.completionStories(w.F));
    expect(sortJson(c2)).toEqual(sortJson(c1));
    expect(c2).toHaveLength(8); // все статусы, в том числе skipped и уточнения

    for (const teller of [w.ST, null, undefined]) {
      const [a, b] = await both(w, (r) => r.completionSessions(w.F, teller));
      expect(b).toEqual(a);
    }
    expect((await w.sql.completionSessions(w.F, w.ST)).map((s) => s.started_at)).toEqual([at(6), at(4)]); // новые первыми

    const [p1, p2] = await both(w, (r) => r.parentEntities(w.F, w.E.self));
    expect(sortJson(p2)).toEqual(sortJson(p1));
    expect(p2).toHaveLength(2);
    expect(await w.sql.parentEntities(w.F, w.E.mom)).toEqual([]);

    const [t1, t2] = await both(w, (r) => r.storyRuTexts(w.F, [w.S.roots1, w.S.draft]));
    expect(sortBy("id")(t2)).toEqual(sortBy("id")(t1));
    expect(await w.sql.storyRuTexts(w.F, [])).toEqual([]);

    const [k1, k2] = await both(w, (r) => r.centerFamilies(AKNC, [w.F, w.F2]));
    expect(k2).toEqual(k1);
    expect(k2).toEqual([{ id: w.F, source: "kiosk", labs: ["lang_kk"], row: null }]);
    expect(await w.sql.centerFamilies(AKNC, [])).toEqual([]);
    // Ц1: второй центр книг АКНЦ не видит
    for (const r of [w.m, w.sql]) expect(await r.centerFamilies("o7k2m4p9q1xz", [w.F, w.F2])).toEqual([]);
  });

  it("правка черновика: поля и updated_at, story_texts.origin = family той же транзакцией (request.headers)", async () => {
    const w = await world();
    const patch = { title: "Новый хлеб", quote: "хлеб", text_ru: "Мама пекла хлеб каждое утро.", title_ko: null, quote_ko: null, text_ko: null, status: "translating" as const, error: null };
    for (const r of [w.m, w.sql]) await r.saveDraft(w.S.roots1, patch, at(90));
    const [s1, s2] = await both(w, (r) => r.story(w.S.roots1));
    // updated_at ставит триггер set_updated_at (now()) — как у прежнего пути; «дополнение» снимает триггер правки text_ru
    const pickDraft = (s: unknown) => drop(["addition_pending", "updated_at"])(s);
    expect(pickDraft(s2)).toEqual(pickDraft(s1));
    expect(s2).toMatchObject({ text_ru: patch.text_ru, text_ko: null, status: "translating", updated_at: expect.any(String) });
    const origins = await db.selectFrom("story_texts").select(["lang", "origin", "text"]).where("story_id", "=", w.S.roots1).execute();
    expect(origins).toEqual([{ lang: "ru", origin: "family", text: patch.text_ru }]); // ko удалён зеркалом: тексты KR пустые
    expect(w.m.t.story_texts.filter((x) => x.story_id === w.S.roots1).map((x) => [x.lang, x.origin])).toEqual([["ru", "family"]]);
    // заголовок живёт до конца транзакции: следующая запись без него — origin прежний, а не family «по наследству»
    await db.updateTable("stories").set({ text_ru: "ИИ поправил" }).where("id", "=", w.S.roots2).execute();
    const ai = await db.selectFrom("story_texts").select("origin").where("story_id", "=", w.S.roots2).where("lang", "=", "ru").executeTakeFirst();
    expect(ai?.origin).toBe("ai");
  });

  it("сборщик: assembleFamily, tellerStories, sourceEntities, sessionStates, storyWithKids", async () => {
    const w = await world();
    const [f1, f2] = await both(w, (r) => r.assembleFamily(w.F));
    expect(f2).toEqual(f1);
    expect(await w.sql.assembleFamily(randomUUID())).toBeNull();

    const [s1, s2] = await both(w, (r) => r.tellerStories(w.F, w.ST));
    expect(sortBy("id")(s2)).toEqual(sortBy("id")(s1));
    expect(Object.keys(s2[0]!).sort()).toEqual(
      "id, family_id, storyteller_id, question_id, block, audio_url, duration_sec, transcript, text_ru, text_ko, title, title_ko, quote, quote_ko, facts, followups, status, error, sort_order, created_at, updated_at, parent_story_id, addition_pending, question_text, touched, fragments"
        .split(", ")
        .sort(),
    );
    expect(s2.find((s) => s.id === w.S.kid2)!.duration_sec).toBe(2.25);

    const [e1, e2] = await both(w, (r) => r.sourceEntities(w.F));
    expect(sortBy("id")(e2)).toEqual(sortBy("id")(e1));

    const [x1, x2] = await both(w, (r) => r.sessionStates(w.ST));
    expect(x2).toEqual(x1);
    expect(x2).toEqual([{ state: {} }, { state: { skipped_question_ids: ["q-r2"] } }]);

    const [k1, k2] = await both(w, (r) => r.storyWithKids(w.S.roots1));
    expect({ top: k2.top, kids: sortBy("id")(k2.kids) }).toEqual({ top: k1.top, kids: sortBy("id")(k1.kids) });
    expect(k2.kids).toHaveLength(3);
    expect(await w.sql.storyWithKids(randomUUID())).toEqual({ top: [], kids: [] });
  });

  it("главы: upsertChapter (вставка, обновление, jsonb null, undefined), blockChapters, tellerRuChapters, deleteChapters", async () => {
    const w = await world();
    const k = { familyId: w.F, storytellerId: w.ST, block: "roots" as LifeBlock };
    const first: Partial<BookChapter> = {
      title: null,
      text: "Абзац.\n\nДругой.",
      story_order: [w.S.roots1, w.S.roots2],
      captions: [],
      epigraph: null,
      checks: [{ check: "structure", severity: "info", detail: "ok" }],
      error: null,
      source_hash: "h1",
      gaps: [{ item: "R3", title: "Дом", questions: ["q-r3"] }],
      attempts: 1,
      status: "checking",
      scores: { coherence: 4, models: { assemble: "mock" } },
      review: null,
      link: undefined,
    };
    for (const r of [w.m, w.sql]) {
      await r.upsertChapter(k, "ru", first);
      await r.upsertChapter(k, "ko", { source_hash: "h1", status: "translating", attempts: 1, story_order: [w.S.roots1] });
      await r.upsertChapter(k, "ru", { source_hash: "h1", status: "ready", link: "Связка.", link_hash: "lh" }); // только эти колонки
    }
    const strip = drop(["id", "created_at", "updated_at"]);
    const [c1, c2] = await both(w, (r) => r.blockChapters(k));
    expect(sortBy("lang")(c2).map(strip)).toEqual(sortBy("lang")(c1).map(strip));
    const ru = c2.find((c) => c.lang === "ru")!;
    expect(ru).toMatchObject({ status: "ready", link: "Связка.", attempts: 1, scores: { coherence: 4 }, text: "Абзац.\n\nДругой." });
    const raw = await db.selectFrom("book_chapters").select("review").where("id", "=", ru.id).executeTakeFirst();
    expect(raw?.review).toBeNull(); // null в jsonb — SQL NULL, а не 'null'::jsonb
    const nulls = await pg.query<{ n: number }>("select count(*)::int as n from book_chapters where review is null and id = $1", [ru.id]);
    expect(nulls.rows[0]!.n).toBe(1);

    // #964 markChecked: запись того же source_hash двигает updated_at триггером set_updated_at
    const before = ru.updated_at;
    await new Promise((r) => setTimeout(r, 5));
    await w.sql.upsertChapter(k, "ru", { source_hash: "h1" });
    const after = (await w.sql.blockChapters(k)).find((c) => c.lang === "ru")!;
    expect(Date.parse(after.updated_at)).toBeGreaterThan(Date.parse(before));
    expect(after.status).toBe("ready");

    await expect(w.sql.upsertChapter({ ...k, block: "youth" }, "ru", { status: "ready" })).rejects.toThrow(/^book_chapters: /); // source_hash not null

    const [r1, r2] = await both(w, (r) => r.tellerRuChapters(w.F, w.ST));
    expect(r2.map(strip)).toEqual(r1.map(strip));

    for (const r of [w.m, w.sql]) await r.deleteChapters((await r.blockChapters(k)).filter((c) => c.lang === "ko").map((c) => c.id));
    const [d1, d2] = await both(w, async (r) => (await r.blockChapters(k)).map((c) => c.lang));
    expect([d1, d2]).toEqual([["ru"], ["ru"]]);
    await w.sql.deleteChapters([]); // пустой in () — без запроса
  });

  it("таймер: touchedStories, tellerChapterScores, recentChapters, recentReadyStories, familiesLangs, linkChapters", async () => {
    const w = await world();
    const k = { familyId: w.F, storytellerId: w.ST, block: "roots" as LifeBlock };
    for (const r of [w.m, w.sql]) {
      await r.upsertChapter(k, "ru", { source_hash: "h1", status: "ready", scores: { fragments: { out: [{ block: "youth" }] } }, link_hash: "x", link: null, review: { show: "chapter" } as never });
    }
    const [t1, t2] = await both(w, (r) => r.touchedStories([w.ST, w.ST2]));
    expect(sortBy("id")(t2)).toEqual(sortBy("id")(t1));
    expect(t2.map((s) => s.id).sort()).toEqual([w.S.roots1, w.S.touched].sort()); // touched = [] — тоже «с разметкой»
    expect(await w.sql.touchedStories([])).toEqual([]);

    const [c1, c2] = await both(w, (r) => r.tellerChapterScores([w.ST]));
    expect(c2).toEqual(c1);

    const since = at(30);
    const [rc1, rc2] = await both(w, (r) => r.recentChapters(since));
    expect(rc2.filter((c) => c.family_id === w.F).map(drop(["updated_at"]))).toEqual(rc1.map(drop(["updated_at"])));
    const [rs1, rs2] = await both(w, (r) => r.recentReadyStories(since));
    expect(rs2.filter((s) => s.family_id === w.F)).toEqual(rs1);
    expect(rs1.map((s) => s.updated_at)).toEqual([at(41), at(40)]); // новые первыми, только основные с разделом и ready

    const [l1, l2] = await both(w, (r) => r.familiesLangs([w.F, w.F2]));
    expect(sortBy("id")(l2)).toEqual(sortBy("id")(l1));
    expect(await w.sql.familiesLangs([])).toEqual([]);

    const [k1, k2] = await both(w, (r) => r.linkChapters([w.ST]));
    expect(k2).toEqual(k1);
    expect(k2[0]).toMatchObject({ review: { show: "chapter" }, link_hash: "x", link: null });
  });

  it("очередь: bumpCounter, storyKeyRow, sessionTeller, chapterStates, chapterState", async () => {
    const w = await world();
    const key = `chapter_refresh_closed_test_${randomUUID().slice(0, 8)}`;
    for (const r of [w.m, w.sql]) {
      await r.bumpCounter(key, 2, at(1));
      await r.bumpCounter(key, 3, at(2));
    }
    const row = await db.selectFrom("app_settings").select(["value", "updated_at"]).where("key", "=", key).executeTakeFirst();
    expect(row).toEqual({ value: { total: 5, last_at: at(2) }, updated_at: at(2) });
    expect(w.m.t.app_settings[0]).toEqual({ key, value: { total: 5, last_at: at(2) }, updated_at: at(2) });

    const [s1, s2] = await both(w, (r) => r.storyKeyRow(w.S.kid1));
    expect(s2).toEqual(s1);
    expect(s2).toEqual({ family_id: w.F, storyteller_id: w.ST, block: null, parent_story_id: w.S.roots1 });
    expect(await w.sql.storyKeyRow(randomUUID())).toBeNull();

    const [t1, t2] = await both(w, (r) => r.sessionTeller(w.SES));
    expect([t1, t2]).toEqual([
      { family_id: w.F, storyteller_id: w.ST },
      { family_id: w.F, storyteller_id: w.ST },
    ]);

    const k = { familyId: w.F, storytellerId: w.ST, block: "roots" as LifeBlock };
    expect(await w.sql.chapterState(k)).toEqual({ print: "", busy: false });
    for (const r of [w.m, w.sql]) {
      await r.upsertChapter(k, "ru", { source_hash: "h", status: "ready", scores: { origin: "ru" } });
      await r.upsertChapter(k, "ko", { source_hash: "h", status: "translating" });
    }
    const [x1, x2] = await both(w, (r) => r.chapterStates(k));
    expect(sortBy("lang")(x2).map(drop(["updated_at"]))).toEqual(sortBy("lang")(x1).map(drop(["updated_at"])));
    const st = await w.sql.chapterState(k);
    expect(st.busy).toBe(true);
    expect(st.print).toMatch(/^ko:translating:\d{4}-\d\d-\d\dT[\d:.]+Z\|ru:ready:\d{4}-\d\d-\d\dT[\d:.]+Z$/);
    expect((await w.m.chapterState(k)).print).toBe(`ko:translating:${at(500)}|ru:ready:${at(500)}`);
  });

  it("ошибки базы — «<что>: …»; где прежний код считал сбой пустым ответом — пусто", async () => {
    const bad = new SqlBookRepo(db);
    const notUuid = "не-uuid";
    await expect(bad.story(notUuid)).rejects.toThrow(/^чтение истории: /);
    await expect(bad.familyBrief(notUuid)).rejects.toThrow(/^семья истории: /);
    await expect(bad.tellerStories(notUuid, notUuid)).rejects.toThrow(/^stories: /);
    await expect(bad.blockChapters({ familyId: notUuid, storytellerId: notUuid, block: "roots" })).rejects.toThrow(/^book_chapters: /);
    await expect(bad.centerFamilies(AKNC, [notUuid])).rejects.toThrow(/^книжный модуль: семьи — /);
    expect(await bad.storyteller(notUuid)).toBeNull();
    expect(await bad.storyTexts([notUuid])).toEqual([]);
    expect(await bad.sourceEntities(notUuid)).toEqual([]);
    expect(await bad.chapterStates({ familyId: notUuid, storytellerId: notUuid, block: "roots" })).toEqual([]);
    expect(await bad.parentEntities(notUuid, notUuid)).toEqual([]);
    expect(await bad.storyWithKids(notUuid)).toEqual({ top: [], kids: [] });
  });
});

// ------------------------------------------------------------------ очередь chapter_refresh: память = Kysely = SQL-функции

/** Прежний путь: mark / claim / finish — SQL-функции миграции 20261205160000 (как rpc), остальное — те же запросы. */
function rpcStore(): RefreshStore {
  const plain = new SqlRefreshStore(db);
  type Raw = { family_id: string; storyteller_id: string; block: string; first_marked_at: Date; due_at: Date; reasons: string[]; running_until: Date | null; rerun: boolean; run_id: string | null };
  const from = (r: Raw): RefreshRow => ({
    familyId: r.family_id,
    storytellerId: r.storyteller_id,
    block: r.block as LifeBlock,
    firstMarkedAt: +r.first_marked_at,
    dueAt: +r.due_at,
    reasons: r.reasons,
    runningUntil: r.running_until ? +r.running_until : null,
    rerun: r.rerun,
    runId: r.run_id,
  });
  const iso = (n: number) => new Date(n).toISOString();
  return {
    get: (k) => plain.get(k),
    extend: (k, run, now) => plain.extend(k, run, now),
    park: (k, run, due, now) => plain.park(k, run, due, now),
    due: (now, o) => plain.due(now, o),
    sweep: (now, max) => plain.sweep(now, max),
    async mark(k, reason, windowMs, now) {
      const r = await pg.query<Raw>("select * from chapter_refresh_mark($1, $2, $3, $4, $5, $6, $7)", [k.familyId, k.storytellerId, k.block, reason, windowMs, REFRESH_CEILING_MS, iso(now)]);
      return from(r.rows[0]!);
    },
    async claim(k, run, now) {
      const r = await pg.query("select * from chapter_refresh_claim($1, $2, $3, $4, $5, $6, $7)", [k.familyId, k.storytellerId, k.block, run, REFRESH_LEASE_MS, REFRESH_MAX_PER_FAMILY, iso(now)]);
      return r.rows.length === 1;
    },
    async finish(k, run, now) {
      const r = await pg.query<Raw>("select * from chapter_refresh_finish($1, $2, $3, $4, $5)", [k.familyId, k.storytellerId, k.block, run, iso(now)]);
      return r.rows[0] ? from(r.rows[0]) : null;
    },
  };
}

/** Один сценарий очереди: окно и потолок, захват, rerun, квота семьи, park, finish, due, sweep, причины. Ключи — свои у прогона. */
async function scenario(store: RefreshStore, fam: string, teller: string) {
  const K = (block: LifeBlock): RefreshKey => ({ familyId: fam, storytellerId: teller, block });
  const run = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const ms = (s: number) => T0 + s * 1000;
  const norm = (r: RefreshRow | null) => (r ? { ...r, familyId: "F", storytellerId: "S" } : null);
  const out: unknown[] = [];
  out.push(norm(await store.mark(K("roots"), "edit", REFRESH_WINDOW_MS, ms(0))));
  out.push(norm(await store.mark(K("roots"), "closed", 0, ms(10))));
  out.push(await store.claim(K("roots"), run(1), ms(5))); // ещё не созрела
  out.push(await store.claim(K("roots"), run(1), ms(11)));
  out.push(await store.claim(K("roots"), run(2), ms(12))); // уже собирает другой
  out.push(norm(await store.mark(K("roots"), "decision", REFRESH_WINDOW_MS, ms(13)))); // во время сборки → rerun, новое окно
  out.push(norm(await store.mark(K("roots"), "edit", REFRESH_WINDOW_MS, ms(14))));
  out.push(await store.extend(K("roots"), run(1), ms(20)), await store.extend(K("roots"), run(2), ms(20)));
  out.push(norm(await store.finish(K("roots"), run(1), ms(30)))); // был rerun — строка остаётся
  out.push(norm(await store.get(K("roots"))));
  for (const b of ["childhood", "youth", "work"] as LifeBlock[]) await store.mark(K(b), "closed", 0, ms(40));
  out.push(await store.claim(K("childhood"), run(3), ms(41)), await store.claim(K("youth"), run(4), ms(41)), await store.claim(K("work"), run(5), ms(41))); // третий — квота семьи
  await store.park(K("childhood"), run(3), ms(100), ms(42));
  out.push(await store.claim(K("work"), run(5), ms(43)));
  out.push(norm(await store.finish(K("youth"), run(4), ms(44)))); // без rerun — строки нет
  out.push(norm(await store.finish(K("work"), run(9), ms(45)))); // чужой run — ничего
  out.push((await store.due(ms(200), { familyId: fam })).map(norm));
  out.push((await store.due(ms(200), { familyId: fam, limit: 1 })).map(norm));
  for (const [i, reason] of ["a", "b", "c", "a", "d", "e", "f", "g", "h", "i", "j", "b"].entries()) await store.mark(K("love"), reason as RefreshReason, 0, ms(300 + i)); // условные причины: правило слияния то же
  out.push((await store.get(K("love")))!.reasons);
  out.push((await store.sweep(ms(300), 60_000)).map(norm).sort((a, b) => a!.block.localeCompare(b!.block)));
  out.push((await store.due(ms(10_000), { familyId: fam })).map(norm));
  return out;
}

describe("очередь chapter_refresh: память = Kysely (withTx вместо rpc) = SQL-функции", () => {
  async function teller() {
    const fam = randomUUID();
    const st = randomUUID();
    await db.insertInto("families").values({ id: fam, name: "Очередь" }).execute();
    await db.insertInto("storytellers").values({ id: st, family_id: fam, name: "Р" }).execute();
    return { fam, st };
  }

  it("один сценарий — одинаковые ответы и строки", async () => {
    const a = await teller();
    const b = await teller();
    const mem = await scenario(memoryRefreshStore(), a.fam, a.st);
    const sql = await scenario(new SqlRefreshStore(db), a.fam, a.st);
    const rpc = await scenario(rpcStore(), b.fam, b.st);
    expect(sql).toEqual(mem);
    expect(rpc).toEqual(mem);
  });

  it("причины: повтор переезжает в конец, хранятся 10 последних — как в chapter_refresh_mark", () => {
    expect(mergeReasons(["a", "b"], "a")).toEqual(["b", "a"]);
    expect(mergeReasons(["a", "a", "b"], "c")).toEqual(["a", "b", "c"]);
    expect(mergeReasons("abcdefghij".split(""), "k")).toEqual("bcdefghijk".split(""));
  });

  it("захват — замок семьи: Kysely ждёт, пока чужая транзакция (старый путь) держит тот же замок", async () => {
    const { fam, st } = await teller();
    const k: RefreshKey = { familyId: fam, storytellerId: st, block: "roots" };
    const store = new SqlRefreshStore(db);
    await store.mark(k, "closed", 0, T0);
    // замок того же ключа в той же транзакции — повторно берётся (reentrant), захват проходит, откат снимает всё
    await expect(
      withTx(db, async (tx) => {
        await xactLock(tx, `chapter_refresh:${fam}`);
        expect(await new SqlRefreshStore(tx).claim(k, "00000000-0000-4000-8000-000000000001", T0 + 1000)).toBe(true);
        throw new Error("откат");
      }),
    ).rejects.toThrow("откат");
    expect((await store.get(k))!.runningUntil).toBeNull(); // захват откатился вместе с транзакцией
    // ключ замка — тот же, что у SQL-функции: hashtextextended('chapter_refresh:' || uuid, 0)
    const h = await pg.query<{ a: string; b: string }>("select hashtextextended('chapter_refresh:' || $1::uuid::text, 0)::text as a, hashtextextended($2, 0)::text as b", [fam.toUpperCase(), `chapter_refresh:${fam.toLowerCase()}`]);
    expect(h.rows[0]!.a).toBe(h.rows[0]!.b);
  });

  it("сбой посреди mark / finish — откат целиком (транзакция)", async () => {
    const { fam, st } = await teller();
    const k: RefreshKey = { familyId: fam, storytellerId: st, block: "roots" };
    await expect(
      withTx(db, async (tx) => {
        await new SqlRefreshStore(tx).mark(k, "closed", 0, T0);
        throw new Error("сбой после отметки");
      }),
    ).rejects.toThrow("сбой после отметки");
    expect(await new SqlRefreshStore(db).get(k)).toBeNull();
  });

  it("ошибки — «chapter_refresh…: …»", async () => {
    const k: RefreshKey = { familyId: "не-uuid", storytellerId: "не-uuid", block: "roots" };
    const store = new SqlRefreshStore(db);
    await expect(store.mark(k, "closed", 0, T0)).rejects.toThrow(/^chapter_refresh_mark: /);
    await expect(store.claim(k, "не-uuid", T0)).rejects.toThrow(/^chapter_refresh_claim: /);
    await expect(store.finish(k, "не-uuid", T0)).rejects.toThrow(/^chapter_refresh_finish: /);
    await expect(store.get(k)).rejects.toThrow(/^chapter_refresh: /);
  });
});

describe("помощники lib/db/sql: xactLock и requestHeaders — только в транзакции", () => {
  it("вне withTx — исключение (замок и заголовки сессии в transaction mode пулера запрещены)", async () => {
    await expect(xactLock(db, "x")).rejects.toThrow("только внутри withTx");
    await expect(requestHeaders(db, { "x-text-origin": "family" })).rejects.toThrow("только внутри withTx");
  });

  it("request.headers видны в транзакции и пропадают после неё; ключи — в нижнем регистре", async () => {
    const seen = await withTx(db, async (tx) => {
      await requestHeaders(tx, { "X-Text-Origin": "family" });
      return (await pg.query<{ h: string }>("select current_setting('request.headers', true) as h")).rows[0]!.h;
    });
    expect(JSON.parse(seen)).toEqual({ "x-text-origin": "family" });
    const after = (await pg.query<{ h: string | null }>("select nullif(current_setting('request.headers', true), '') as h")).rows[0]!.h;
    expect(after).toBeNull();
  });
});

// ------------------------------------------------------------------ выбор адаптера

describe("bookRepoOrNull() / bookRepoFor(): выбор адаптера", () => {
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
    const fake = {} as Parameters<typeof m.bookRepoFor>[0];
    return { repo: m.bookRepoOrNull()?.constructor.name ?? null, given: m.bookRepoFor(fake).constructor.name, queue: m.bookRepoFor(fake).refreshStore().constructor.name };
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toEqual({ repo: "SqlBookRepo", given: "SqlBookRepo", queue: "SqlRefreshStore" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toEqual({ repo: "SupabaseBookRepo", given: "SupabaseBookRepo", queue: "Object" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toEqual({ repo: null, given: "SupabaseBookRepo", queue: "Object" });
  });

  it("В2: Production (book: prod true) + DATABASE_URL → Kysely без repo_sql; без DATABASE_URL (e2e «как в проде») → supabase-js", async () => {
    const sqlWant = { repo: "SqlBookRepo", given: "SqlBookRepo", queue: "SqlRefreshStore" };
    const sbWant = { repo: "SupabaseBookRepo", given: "SupabaseBookRepo", queue: "Object" };
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toEqual(sbWant);
    expect(await pick({ FLAGS_ON: "none", ...SB })).toEqual(sbWant);
  });
});
