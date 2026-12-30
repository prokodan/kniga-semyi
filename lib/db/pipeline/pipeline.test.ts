// А3-3: область pipeline — контрактные тесты «память = Kysely (PGlite)» для PipelineRepo (шаги конвейера) и PipelineOps
// (kick, heal, языки книги); отдельно — nameHints (= прежний loadNameHints), ссылка семьи, аудио, древо, выбор адаптера.
// Все миграции прогоняются в PGlite, значения читаются теми же парсерами, что в pg (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { loadNameHints } from "@/lib/interview/names-db";
import { AudioFileError, MemoryPipelineRepo, type PipelineRepo } from "@/lib/pipeline/repo";
import { BUDGET_WAIT, CONSENT_WAIT, STORAGE_WAIT } from "@/lib/pipeline/wait-mark";
import type { FamilyEntity, Story } from "@/lib/types";
import { FakeSupabase } from "../testing/fake-supabase";
import { json } from "../sql/core";
import type { Db } from "../sql/core";
import { migratedPglite, pgliteDb } from "../sql/testing/pglite";
import { MemoryObjectStore } from "../storage/memory";
import { tokenConfig, TokenService } from "../tokens";
import { SqlTokenRows } from "../family/tokens-sql";
import { MemoryPipelineOps } from "./memory";
import { SqlPipelineOps, SqlPipelineRepo } from "./sql";
import type { PipelineOps } from "./types";

const store = new MemoryObjectStore();
vi.mock("server-only", () => ({}));
vi.mock("../storage/server", () => ({ objectStore: () => store, objectStoreOrNull: () => store }));

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const saved = { pepper: process.env.TOKEN_PEPPER, cron: process.env.CRON_SECRET };
afterEach(() => {
  if (saved.pepper === undefined) delete process.env.TOKEN_PEPPER;
  else process.env.TOKEN_PEPPER = saved.pepper;
  if (saved.cron === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = saved.cron;
});

const iso = (ms: number) => new Date(ms).toISOString();
const T0 = Date.parse("2026-12-01T10:00:00.000Z");
const mkStory = (o: Partial<Story> & Pick<Story, "id" | "family_id" | "storyteller_id">): Story =>
  ({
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
    status: "uploaded",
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
    created_at: iso(T0),
    updated_at: iso(T0),
    ...o,
  }) as Story;

// ------------------------------------------------------------------ мир теста: одни сценарии на память и Kysely

interface Obs {
  texts: { lang: string; title: string | null; text: string | null; quote: string | null }[];
  entities: { name_ru: string; name_ko: string | null; name_kk: string | null; description: string | null; source: string; story_ids: string[] }[];
}

interface World {
  repo: PipelineRepo;
  family(o?: { name?: string; labs?: string[]; book_langs?: string[] | null; culture_packs?: string[] }): Promise<string>;
  teller(familyId: string, o?: { name?: string; spoken_langs?: string[] }): Promise<string>;
  story(o: Partial<Story> & Pick<Story, "family_id" | "storyteller_id">): Promise<Story>;
  entity(familyId: string, o: { name_ru: string; description?: string | null; source?: "auto" | "family"; story_ids?: string[]; name_ko?: string | null; name_kk?: string | null }): Promise<void>;
  session(familyId: string, tellerId: string, o: { ended_at?: string | null; state: Record<string, unknown> }): Promise<string>;
  markEdited(storyId: string): Promise<void>;
  observe(storyId: string, familyId: string): Promise<Obs>;
}

function memoryWorld(): World {
  const repo = new MemoryPipelineRepo();
  repo.sessions = new Map();
  let n = 0;
  return {
    repo,
    async family(o = {}) {
      const id = randomUUID();
      if (o.book_langs) repo.bookLangs.set(id, o.book_langs as never);
      if (o.culture_packs) repo.packs.set(id, o.culture_packs);
      return id;
    },
    async teller(_f, o = {}) {
      const id = randomUUID();
      if (o.name) repo.names.set(id, o.name);
      if (o.spoken_langs) repo.spoken.set(id, o.spoken_langs as never);
      return id;
    },
    async story(o) {
      const s = mkStory({ id: randomUUID(), ...o });
      repo.add(s);
      return s;
    },
    async entity(familyId, o) {
      repo.entities.push({
        id: `e${++n}`,
        family_id: familyId,
        kind: "person",
        name_ru: o.name_ru,
        name_ko: o.name_ko ?? null,
        name_kk: o.name_kk ?? null,
        description: o.description ?? null,
        story_ids: o.story_ids ?? [],
        source: o.source ?? "auto",
        updated_at: iso(T0),
      } as FamilyEntity);
    },
    async session(_f, _t, o) {
      const id = randomUUID();
      repo.sessions!.set(id, { ended_at: o.ended_at ?? null, state: o.state });
      return id;
    },
    async markEdited(storyId) {
      repo.edited.add(storyId);
    },
    async observe(storyId, familyId) {
      return {
        texts: (repo.texts.get(storyId) ?? []).map((r) => ({ lang: r.lang, title: r.title, text: r.text, quote: r.quote })),
        entities: repo.entities
          .filter((e) => e.family_id === familyId)
          .map((e) => ({ name_ru: e.name_ru, name_ko: e.name_ko, name_kk: e.name_kk ?? null, description: e.description, source: e.source, story_ids: e.story_ids })),
      };
    },
  };
}

function sqlWorld(): World & { sql: SqlPipelineRepo } {
  const repo = new SqlPipelineRepo(db, "audio", { langKk: () => true, spokenKk: () => true, mixed: () => true });
  return {
    repo,
    sql: repo,
    async family(o = {}) {
      const r = await db
        .insertInto("families")
        .values({
          name: o.name ?? "Семья Т.",
          gift_date: "2027-01-15",
          contact: "t@example.com",
          ...(o.labs ? { labs: o.labs } : {}),
          ...(o.book_langs ? { book_langs: o.book_langs } : {}),
          ...(o.culture_packs ? { culture_packs: o.culture_packs } : {}),
        })
        .returning("id")
        .executeTakeFirstOrThrow();
      return r.id;
    },
    async teller(familyId, o = {}) {
      const r = await db
        .insertInto("storytellers")
        .values({ family_id: familyId, name: o.name ?? "Рассказчик", ...(o.spoken_langs ? { spoken_langs: o.spoken_langs } : {}) })
        .returning("id")
        .executeTakeFirstOrThrow();
      return r.id;
    },
    async story(o) {
      const s = mkStory({ id: randomUUID(), ...o });
      await insertStory(s);
      return s;
    },
    async entity(familyId, o) {
      await db
        .insertInto("family_entities")
        .values({
          family_id: familyId,
          kind: "person",
          name_ru: o.name_ru,
          name_ko: o.name_ko ?? null,
          name_kk: o.name_kk ?? null,
          description: o.description ?? null,
          story_ids: o.story_ids ?? [],
          source: o.source ?? "auto",
        })
        .execute();
    },
    async session(familyId, tellerId, o) {
      const r = await db
        .insertInto("sessions")
        .values({ family_id: familyId, storyteller_id: tellerId, state: json(o.state), ended_at: o.ended_at ?? null })
        .returning("id")
        .executeTakeFirstOrThrow();
      return r.id;
    },
    async markEdited(storyId) {
      await db.updateTable("story_texts").set({ origin: "family" }).where("story_id", "=", storyId).where("lang", "=", "ru").execute();
    },
    async observe(storyId, familyId) {
      const texts = await db.selectFrom("story_texts").select(["lang", "title", "text", "quote"]).where("story_id", "=", storyId).execute();
      const entities = await db
        .selectFrom("family_entities")
        .select(["name_ru", "name_ko", "name_kk", "description", "source", "story_ids"])
        .where("family_id", "=", familyId)
        .execute();
      return { texts, entities };
    },
  };
}

async function insertStory(s: Story) {
  await db
    .insertInto("stories")
    .values({
      id: s.id,
      family_id: s.family_id,
      storyteller_id: s.storyteller_id,
      session_id: s.session_id,
      parent_story_id: s.parent_story_id,
      question_id: s.question_id,
      audio_url: s.audio_url,
      duration_sec: s.duration_sec,
      transcript: s.transcript,
      text_ru: s.text_ru,
      text_ko: s.text_ko,
      title: s.title,
      title_ko: s.title_ko,
      quote: s.quote,
      quote_ko: s.quote_ko,
      facts: json(s.facts),
      followups: json(s.followups),
      status: s.status,
      error: s.error,
      kick_attempts: s.kick_attempts,
      step_started_at: s.step_started_at,
      created_at: s.created_at,
      updated_at: s.updated_at,
    })
    .execute();
}

const norm = (xs: string[]) => [...xs].sort();

// ------------------------------------------------------------------ PipelineRepo: память = Kysely

describe.each([
  ["MemoryPipelineRepo", memoryWorld],
  ["SqlPipelineRepo (PGlite)", sqlWorld],
] as const)("PipelineRepo: %s", (_name, make) => {
  it("getStory: нет истории → null; есть — поля, длительность числом, тексты ru / ko", async () => {
    const w = make();
    expect(await w.repo.getStory(randomUUID())).toBeNull();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, status: "editing", transcript: "Расшифровка", duration_sec: 61.5, text_ru: "Текст", title: "Заголовок", quote: "Цитата", text_ko: "본문", title_ko: "제목" });
    const got = await w.repo.getStory(s.id);
    expect(got).toMatchObject({ id: s.id, family_id: f, storyteller_id: t, status: "editing", transcript: "Расшифровка", duration_sec: 61.5, kick_attempts: 0, text_ru: "Текст", title: "Заголовок", quote: "Цитата", text_ko: "본문", title_ko: "제목" });
    expect(typeof got?.duration_sec).toBe("number");
  });

  it("updateStory: колонки, jsonb, null-сброс, зеркало текстов; updated_at не назад", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, audio_parts: [{ path: "a" }] as never });
    const before = await w.repo.getStory(s.id);
    const followups = [{ q: "Где это было?", a: "В Ташкенте" }] as never;
    const facts = [{ kind: "place", value: "Ташкент" }] as never;
    await w.repo.updateStory(s.id, {
      status: "translating",
      transcript: "Новая расшифровка",
      text_ru: "Русский текст",
      title: "Название",
      quote: "Цитата",
      followups,
      facts,
      kick_attempts: 2,
      step_started_at: iso(T0 + 5_000),
      addition_pending: true,
      error: "сбой",
      duration_sec: 12,
      audio_parts: null,
      deferred_followup: null,
    });
    const got = await w.repo.getStory(s.id);
    expect(got).toMatchObject({ status: "translating", transcript: "Новая расшифровка", text_ru: "Русский текст", title: "Название", quote: "Цитата", kick_attempts: 2, addition_pending: true, error: "сбой", duration_sec: 12, audio_parts: null, deferred_followup: null });
    expect(got?.followups).toEqual(followups);
    expect(got?.facts).toEqual(facts);
    expect(Date.parse(got!.step_started_at!)).toBe(T0 + 5_000);
    expect(Date.parse(got!.updated_at)).toBeGreaterThanOrEqual(Date.parse(before!.updated_at));
    // jsonb: объект с вложенностью и snake_case
    await w.repo.updateStory(s.id, { deferred_followup: { text: "Позже", at: iso(T0) } as never, asr_unsure: [{ word: "Иван" }] as never });
    const again = await w.repo.getStory(s.id);
    expect(again?.deferred_followup).toEqual({ text: "Позже", at: iso(T0) });
    expect(again?.asr_unsure).toEqual([{ word: "Иван" }]);
  });

  it("тексты: новый text_ru убирает перевод kk (устарел), saveText заменяет строку, dropTranslations — только ИИ-переводы без колонок", async () => {
    const w = make();
    const f = await w.family({ book_langs: ["ru", "kk"] });
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, text_ru: "Первый текст", title: "Т", quote: "Ц" });
    const plan0 = await w.repo.translationPlan!(s);
    expect(norm(plan0.langs)).toEqual(["kk", "ru"]);
    expect(plan0.have).toEqual(["ru"]);

    await w.repo.saveText!(s, "kk", { title: "Тақырып", text: "Мәтін", quote: "Дәйексөз" });
    await w.repo.saveText!(s, "kk", { title: "Тақырып 2", text: "Мәтін 2", quote: null }); // повторная запись — одна строка
    const obs = await w.observe(s.id, f);
    expect(obs.texts.filter((r) => r.lang === "kk")).toEqual([{ lang: "kk", title: "Тақырып 2", text: "Мәтін 2", quote: null }]);
    expect(norm((await w.repo.translationPlan!(s)).have)).toEqual(["kk", "ru"]);
    // колонки не затронуты переводом kk
    expect((await w.repo.getStory(s.id))?.text_ru).toBe("Первый текст");

    await w.repo.dropTranslations!(s);
    expect((await w.repo.translationPlan!(s)).have).toEqual(["ru"]);

    await w.repo.saveText!(s, "kk", { title: "Т", text: "Старый перевод", quote: null });
    await w.repo.updateStory(s.id, { text_ru: "Правка русского" }); // триггер stories_stale_translations / память
    expect((await w.repo.translationPlan!(s)).have).toEqual(["ru"]);
    expect((await w.repo.getStory(s.id))?.text_ru).toBe("Правка русского");
  });

  it("Л4e: оригинал на языке рассказа (is_original) переживает новый text_ru и обычную пересборку; правка семьи — не трогается", async () => {
    const w = make();
    const f = await w.family({ book_langs: ["kk", "ru"] });
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, text_ru: null, title: null, quote: null });
    await w.repo.saveText!(s, "kk", { title: "Ауыл", text: "Мен ауылда тудым.", quote: null }, { original: true });
    await w.repo.saveText!(s, "ru", { title: "Аул", text: "Я родился в ауле.", quote: null }, { sourceHash: "h1" });
    await w.repo.saveText!(s, "ko", { title: "마을", text: "правка семьи", quote: null }, { sourceHash: "h1", origin: "family" });
    const rows = async () => norm((await w.repo.storyTexts!(s)).map((r) => `${r.lang}:${r.is_original ? "orig" : r.origin}:${r.source_hash ?? "-"}`));
    expect(await rows()).toEqual(["kk:orig:-", "ko:family:h1", "ru:ai:h1"]);
    expect((await w.repo.getStory(s.id))?.text_ru).toBe("Я родился в ауле."); // строка ru — чтение как всегда
    // переводы ИИ заново: ru уходит, оригинал и правка семьи — нет
    await w.repo.dropTranslations!(s, { native: true });
    expect(await rows()).toEqual(["kk:orig:-", "ko:family:h1"]);
    // пересборка с edit: и оригинал; правка семьи на переводе остаётся
    await w.repo.dropTranslations!(s, { native: true, original: true });
    expect(await rows()).toEqual(["ko:family:h1"]);
    // старая пересборка (без native) оригинал не видит: kk без колонок у ИИ уходил всегда, но is_original держится
    await w.repo.saveText!(s, "kk", { title: "Ауыл", text: "Мен ауылда тудым.", quote: null }, { original: true });
    await w.repo.updateStory(s.id, { text_ru: "Русский текст" }); // триггер stories_stale_translations после Л4e
    expect((await rows()).filter((r) => r.startsWith("kk"))).toEqual(["kk:orig:-"]);
  });

  it("translationPlan: без book_langs — ru + ko по колонкам", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t });
    expect(norm((await w.repo.translationPlan!(s)).langs)).toEqual(["ko", "ru"]);
  });

  it("familyEdited: правка семьи (origin family у ru) — да, иначе нет", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, text_ru: "Текст", title: "Т" });
    expect(await w.repo.familyEdited!(s)).toBe(false);
    await w.markEdited(s.id);
    expect(await w.repo.familyEdited!(s)).toBe(true);
  });

  it("storytellerName: имя, неизвестный id — пустая строка", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f, { name: "Рассказчица А." });
    expect(await w.repo.storytellerName(t)).toBe("Рассказчица А.");
    expect(await w.repo.storytellerName(randomUUID())).toBe("");
  });

  it("children / earlier: уточнения истории; прошлые основные истории рассказчика по возрасту, без пропущенных и чужих", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const t2 = await w.teller(f);
    const e1 = await w.story({ family_id: f, storyteller_id: t, status: "ready", transcript: "Раньше 1", created_at: iso(T0 - 3_000) });
    const e2 = await w.story({ family_id: f, storyteller_id: t, status: "ready", transcript: "Раньше 2", created_at: iso(T0 - 2_000) });
    await w.story({ family_id: f, storyteller_id: t, status: "skipped", created_at: iso(T0 - 1_500) });
    await w.story({ family_id: f, storyteller_id: t2, status: "ready", created_at: iso(T0 - 1_000) });
    const main = await w.story({ family_id: f, storyteller_id: t, status: "editing", created_at: iso(T0) });
    await w.story({ family_id: f, storyteller_id: t, status: "ready", created_at: iso(T0 + 1_000) }); // позже — не «раньше»
    const c1 = await w.story({ family_id: f, storyteller_id: t, parent_story_id: main.id, status: "ready", transcript: "Ответ 1", created_at: iso(T0 + 2_000) });
    const c2 = await w.story({ family_id: f, storyteller_id: t, parent_story_id: main.id, status: "uploaded", transcript: null, created_at: iso(T0 + 3_000) });

    const earlier = await w.repo.earlier!(main);
    expect(earlier.map((s) => s.id)).toEqual([e1.id, e2.id]);
    expect(earlier.map((s) => s.transcript)).toEqual(["Раньше 1", "Раньше 2"]);
    const kids = await w.repo.children!(main);
    expect(norm(kids.map((s) => s.id))).toEqual(norm([c1.id, c2.id]));
    expect(kids.find((s) => s.id === c1.id)).toMatchObject({ transcript: "Ответ 1", status: "ready" });
  });

  it("словарь: saveEntities дописывает главу, добавляет новое, описание — только у auto без описания; написания — только где пусто", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const s1 = await w.story({ family_id: f, storyteller_id: t, created_at: iso(T0) });
    const s2 = await w.story({ family_id: f, storyteller_id: t, created_at: iso(T0 + 1_000) });
    await w.entity(f, { name_ru: "Бабушка Мария", source: "family", description: "Мама отца", story_ids: [s1.id] });
    await w.entity(f, { name_ru: "Дядя Коля", source: "auto", description: null, story_ids: [s1.id] });

    await w.repo.saveEntities!(s2, [
      { kind: "person", name_ru: "бабушка мария", description: "Новое описание" }, // та же запись (регистр) — глава, описание семьи не трогаем
      { kind: "person", name_ru: "Дядя Коля", description: "Брат отца" }, // auto без описания — описание дописывается
      { kind: "place", name_ru: "Ташкент", description: "Город детства" }, // новое
    ]);
    const ents = (await w.observe(s1.id, f)).entities.sort((a, b) => a.name_ru.localeCompare(b.name_ru, "ru"));
    expect(ents.map((e) => e.name_ru)).toEqual(["Бабушка Мария", "Дядя Коля", "Ташкент"]);
    const byName = Object.fromEntries(ents.map((e) => [e.name_ru, e]));
    expect(byName["Бабушка Мария"]).toMatchObject({ description: "Мама отца", source: "family" });
    expect(norm(byName["Бабушка Мария"]!.story_ids)).toEqual(norm([s1.id, s2.id]));
    expect(byName["Дядя Коля"]).toMatchObject({ description: "Брат отца" });
    expect(norm(byName["Дядя Коля"]!.story_ids)).toEqual(norm([s1.id, s2.id]));
    expect(byName["Ташкент"]).toMatchObject({ description: "Город детства", source: "auto", story_ids: [s2.id] });

    const loaded = await w.repo.familyEntities!(s2);
    expect(loaded.map((e) => e.name_ru).sort()).toEqual(["Бабушка Мария", "Дядя Коля", "Ташкент"].sort());
    await w.repo.saveEntities!(s2, []); // пусто — ничего не делает

    // написания: только где пусто
    const mine = loaded.find((e) => e.name_ru === "Дядя Коля")!;
    const other = loaded.find((e) => e.name_ru === "Ташкент")!;
    await w.repo.saveSpellings!(s2, [
      { id: mine.id, name_ko: "니콜라이" },
      { id: other.id, name_ko: "타슈켄트" },
    ]);
    await w.repo.saveSpellings!(s2, [{ id: mine.id, name_ko: "다른 이름" }]); // второй раз — уже занято
    await w.repo.saveSpellingsKk!(s2, [{ id: mine.id, name_kk: "Николай" }]);
    await w.repo.saveSpellingsKk!(s2, [{ id: mine.id, name_kk: "Басқа" }]);
    const after = Object.fromEntries((await w.observe(s1.id, f)).entities.map((e) => [e.name_ru, e]));
    expect(after["Дядя Коля"]).toMatchObject({ name_ko: "니콜라이", name_kk: "Николай" });
    expect(after["Ташкент"]).toMatchObject({ name_ko: "타슈켄트", name_kk: null });
    // чужая семья: тот же id в другой семье не обновляется
    const f2 = await w.family();
    const t2 = await w.teller(f2);
    const foreign = await w.story({ family_id: f2, storyteller_id: t2 });
    await w.repo.saveSpellings!(foreign, [{ id: other.id, name_ko: "чужое" }]);
    expect((await w.observe(s1.id, f)).entities.find((e) => e.name_ru === "Ташкент")?.name_ko).toBe("타슈켄트");
  });

  it("интервью: interviewHold и pendingFollowup по состоянию сессии", async () => {
    const w = make();
    const f = await w.family();
    const t = await w.teller(f);
    const parentId = randomUUID();
    const sid = await w.session(f, t, {
      state: { current_question_id: "q1", current_story_id: parentId, followup_at: iso(T0), pending_followup: "А что было потом?", answered_question_ids: [], skipped_question_ids: [] },
    });
    const parent = await w.story({ id: parentId, family_id: f, storyteller_id: t, session_id: sid, question_id: "q1", created_at: iso(T0 - 60_000) } as never);
    const child = await w.story({ family_id: f, storyteller_id: t, session_id: sid, parent_story_id: parent.id, created_at: iso(T0 + 1_000) });

    expect(await w.repo.interviewHold!(parent, T0 + 60_000)).toBe(true); // задано минуту назад
    expect(await w.repo.interviewHold!(parent, T0 + 10 * 60_000)).toBe(false); // семья ушла: > 5 мин без движения
    expect(await w.repo.pendingFollowup!(parent, child)).toBe("А что было потом?");

    const noSession = await w.story({ family_id: f, storyteller_id: t, question_id: "q1" });
    expect(await w.repo.interviewHold!(noSession, T0)).toBe(false);
    expect(await w.repo.pendingFollowup!(noSession, noSession)).toBeNull();

    // завершённая сессия — не держим и вопроса нет
    const ended = await w.session(f, t, { ended_at: iso(T0), state: { current_question_id: "q2", current_story_id: parentId, pending_followup: "Вопрос" } });
    const p2 = await w.story({ family_id: f, storyteller_id: t, session_id: ended, question_id: "q2" });
    expect(await w.repo.interviewHold!(p2, T0)).toBe(false);
    expect(await w.repo.pendingFollowup!(p2, p2)).toBeNull();
  });

  it("пакеты и язык рассказа: mixedPacks, culturePacks, spokenLangs", async () => {
    const w = make();
    const f = await w.family({ culture_packs: ["general", "koryo"] });
    const t = await w.teller(f, { spoken_langs: ["kk"] });
    const s = await w.story({ family_id: f, storyteller_id: t });
    expect(await w.repo.mixedPacks!(s)).toEqual(["general", "koryo"]);
    expect(await w.repo.culturePacks!(s)).toEqual(["general", "koryo"]);
    expect(await w.repo.spokenLangs!(s)).toEqual(["kk"]);
  });
});

// ------------------------------------------------------------------ только Kysely

describe("SqlPipelineRepo: то, чего нет у памяти", () => {
  it("nameHints = прежний loadNameHints (supabase-js) на тех же данных", async () => {
    const w = sqlWorld();
    const f = await w.family({ name: "Семья Ким", culture_packs: ["general", "koryo"] });
    const t = await w.teller(f, { name: "Ким Мария" });
    await db.updateTable("storytellers").set({ birth_place: "Ташкент" }).where("id", "=", t).execute();
    await w.entity(f, { name_ru: "Лариса", source: "family", story_ids: [randomUUID(), randomUUID()] });
    await w.entity(f, { name_ru: "Самарканд", source: "auto", story_ids: [randomUUID()] });
    const s = await w.story({ family_id: f, storyteller_id: t, status: "ready", facts: [{ kind: "person", name: "Хан Сергей" }] as never });
    const got = await w.repo.nameHints!(s);

    const fake = new FakeSupabase();
    fake.rows("storytellers").push({ id: t, name: "Ким Мария", birth_place: "Ташкент", family_id: f });
    fake.rows("families").push({ id: f, name: "Семья Ким", labs: [], culture_packs: ["general", "koryo"] });
    fake.rows("family_entities").push(
      { family_id: f, name_ru: "Лариса", source: "family", story_ids: ["a", "b"], updated_at: iso(T0), same_as: null },
      { family_id: f, name_ru: "Самарканд", source: "auto", story_ids: ["c"], updated_at: iso(T0), same_as: null },
    );
    fake.rows("stories").push({ storyteller_id: t, status: "ready", facts: [{ kind: "person", name: "Хан Сергей" }], created_at: iso(T0) });
    const want = await loadNameHints(fake as never, t, () => true);
    expect(got.length).toBeGreaterThan(0);
    expect(got).toEqual(want);
    expect(got).toEqual(expect.arrayContaining(["Лариса", "Самарканд"]));
  });

  it("nameHints: неизвестный рассказчик — хотя бы словарь, не падает", async () => {
    const w = sqlWorld();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: randomUUID() as never }).catch(() => null);
    expect(s).toBeNull(); // FK: истории без рассказчика нет — проверяем сам запрос на чужом id
    const hints = await w.repo.nameHints!({ ...mkStory({ id: randomUUID(), family_id: f, storyteller_id: randomUUID() }) });
    expect(Array.isArray(hints)).toBe(true);
    void t;
  });

  it("saveEntities: ту же запись добавила соседняя глава (23505) — дописываем главу к ней", async () => {
    const w = sqlWorld();
    const f = await w.family();
    const t = await w.teller(f);
    const s1 = await w.story({ family_id: f, storyteller_id: t });
    const s2 = await w.story({ family_id: f, storyteller_id: t });
    await w.entity(f, { name_ru: "Ташкент", story_ids: [s1.id] });
    // «чтение до вставки соседа»: первый вызов familyEntities видит пустой словарь
    const spy = vi.spyOn(w.sql, "familyEntities").mockResolvedValueOnce([]);
    await w.repo.saveEntities!(s2, [{ kind: "place", name_ru: "ташкент", description: null }]);
    spy.mockRestore();
    const ents = (await w.observe(s1.id, f)).entities;
    expect(ents).toHaveLength(1);
    expect(norm(ents[0]!.story_ids)).toEqual(norm([s1.id, s2.id]));
  });

  it("checkFamilyToken: по хэшу ссылки; чужой токен и чужая семья — нет", async () => {
    process.env.TOKEN_PEPPER = PEPPER;
    const w = sqlWorld();
    const f = await w.family();
    const f2 = await w.family();
    const svc = new TokenService(new SqlTokenRows(db), tokenConfig());
    await svc.register(f, "a".repeat(64));
    expect(await w.repo.checkFamilyToken(f, "a".repeat(64))).toBe(true);
    expect(await w.repo.checkFamilyToken(f, "b".repeat(64))).toBe(false);
    expect(await w.repo.checkFamilyToken(f2, "a".repeat(64))).toBe(false);
  });

  it("updateTree: зовёт обратный вызов с семьёй истории; без него — ничего", async () => {
    const w = sqlWorld();
    const f = await w.family({ labs: ["tree_v1"] });
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t });
    const calls: { id: string; labs: string[] | null }[] = [];
    const repo = new SqlPipelineRepo(db, "audio", { tree: async (fam) => void calls.push({ id: fam.id, labs: fam.labs ?? null }) });
    await repo.updateTree!(s);
    expect(calls).toEqual([{ id: f, labs: ["tree_v1"] }]);
    await expect(w.repo.updateTree!(s)).resolves.toBeUndefined(); // без tree — не трогаем
  });

  it("флаги языков берутся из опций: без langKk перевод на kk не планируется", async () => {
    const w = sqlWorld();
    const f = await w.family({ book_langs: ["ru", "kk"] });
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t });
    const off = new SqlPipelineRepo(db);
    expect(norm((await off.translationPlan!(s)).langs)).not.toContain("kk");
    expect(norm((await w.repo.translationPlan!(s)).langs)).toContain("kk");
    expect(await off.spokenLangs!(s)).toBeNull();
    expect(await off.mixedPacks!(s)).toBeNull();
  });

  it("Л8a (A-01): план перевода видит book_any_lang из опций — книга ru | en переводится на en, без корейского", async () => {
    const w = sqlWorld();
    const f = await w.family({ book_langs: ["ru", "en", "uk"] });
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t });
    const any = new SqlPipelineRepo(db, "audio", { langKk: () => true, bookAny: () => true });
    expect(norm((await any.translationPlan!(s)).langs)).toEqual(norm(["ru", "en", "uk"])); // докупленный uk — с флагом
    // без опции (флаг выключен, откат): языки книги как есть, без докупленного и без корейского (A-10)
    expect(norm((await w.repo.translationPlan!(s)).langs)).toEqual(norm(["ru", "en"]));
  });

  it("loadAudio: из хранилища по пути (с префиксом бакета и без), пустой и отсутствующий файл — понятные ошибки", async () => {
    const w = sqlWorld();
    await store.put("audio", "fam/story.webm", new Uint8Array([1, 2, 3, 4]), { contentType: "audio/webm;codecs=opus" });
    await store.put("audio", "fam/empty.webm", new Uint8Array([]), { contentType: "audio/webm" });
    const a = await w.repo.loadAudio("fam/story.webm");
    expect(a).toEqual({ base64: Buffer.from([1, 2, 3, 4]).toString("base64"), mimeType: "audio/webm", bytes: 4 });
    expect((await w.repo.loadAudio("/audio/fam/story.webm")).bytes).toBe(4);
    await expect(w.repo.loadAudio("fam/empty.webm")).rejects.toThrow("аудиофайл пустой");
    await expect(w.repo.loadAudio("fam/none.webm")).rejects.toThrow("аудио из хранилища");
  });

  it("#1914: беда с самим файлом — AudioFileError (повтор не поможет); сбой хранилища — обычная ошибка (повторим)", async () => {
    const w = sqlWorld();
    await store.put("audio", "fam/empty2.webm", new Uint8Array([]), { contentType: "audio/webm" });
    await expect(w.repo.loadAudio("fam/empty2.webm")).rejects.toBeInstanceOf(AudioFileError);
    await expect(w.repo.loadAudio("fam/none2.webm")).rejects.toBeInstanceOf(AudioFileError);
    const get = vi.spyOn(store, "get").mockRejectedValue(new Error("503 Service Unavailable"));
    const down = await w.repo.loadAudio("fam/story.webm").catch((e: unknown) => e);
    get.mockRestore();
    expect(down).toBeInstanceOf(Error);
    expect(down).not.toBeInstanceOf(AudioFileError);
  });

  it("#1914: запись по ссылке: 404 — беда с файлом, 503 и 429 — повторим", async () => {
    const w = sqlWorld();
    const http = async (status: number) => {
      vi.stubGlobal("fetch", async () => new Response("", { status }));
      try {
        return await w.repo.loadAudio("https://files.example/a.webm").catch((e: unknown) => e);
      } finally {
        vi.unstubAllGlobals();
      }
    };
    expect(await http(404)).toBeInstanceOf(AudioFileError);
    for (const s of [503, 429, 408]) expect(await http(s)).not.toBeInstanceOf(AudioFileError);
  });

  it("ошибки базы — «<что>: <текст>», без данных семьи; пустой патч только двигает updated_at", async () => {
    const w = sqlWorld();
    await expect(w.repo.getStory("не-uuid")).rejects.toThrow(/^чтение истории: /);
    await expect(w.repo.updateStory("не-uuid", { status: "ready" })).rejects.toThrow(/^обновление истории: /);
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t });
    await expect(w.repo.updateStory(s.id, {})).resolves.toBeUndefined();
  });

  it("numeric duration_sec: строка из базы → число; метки времени — ISO с миллисекундами", async () => {
    const w = sqlWorld();
    const f = await w.family();
    const t = await w.teller(f);
    const s = await w.story({ family_id: f, storyteller_id: t, duration_sec: 0.5, created_at: "2026-12-01T10:00:00.123Z" });
    const got = await w.repo.getStory(s.id);
    expect(got?.duration_sec).toBe(0.5);
    expect(got?.created_at).toBe("2026-12-01T10:00:00.123Z");
  });
});

// ------------------------------------------------------------------ PipelineOps: память = Kysely

interface OpsWorld {
  ops: PipelineOps;
  family(o?: { book_langs?: string[]; labs?: string[]; source?: string }): Promise<string>;
  story(o: { family_id: string; status: string; updated_at: string; created_at?: string; error?: string | null; parent_story_id?: string | null; kick_attempts?: number; step_started_at?: string | null }): Promise<string>;
  usage(storyId: string, status: string, error: string | null, at: string): Promise<void>;
  read(id: string): Promise<{ status: string; error: string | null; kick_attempts: number; step_started_at: string | null }>;
}

function memoryOps(): OpsWorld {
  const ops = new MemoryPipelineOps();
  return {
    ops,
    async family(o = {}) {
      const id = randomUUID();
      ops.families.set(id, { id, book_langs: o.book_langs ?? null, labs: o.labs ?? null, source: o.source ?? "family" });
      return id;
    },
    async story(o) {
      const id = randomUUID();
      ops.stories.set(id, {
        id,
        family_id: o.family_id,
        status: o.status as never,
        kick_attempts: o.kick_attempts ?? 0,
        parent_story_id: o.parent_story_id ?? null,
        error: o.error ?? null,
        updated_at: o.updated_at,
        created_at: o.created_at ?? o.updated_at,
        step_started_at: o.step_started_at ?? null,
      });
      return id;
    },
    async usage(storyId, status, error, at) {
      ops.usage.push({ story_id: storyId, status, error, created_at: at });
    },
    async read(id) {
      const s = ops.stories.get(id)!;
      return { status: s.status, error: s.error, kick_attempts: s.kick_attempts, step_started_at: s.step_started_at };
    },
  };
}

function sqlOps(): OpsWorld {
  const w = sqlWorld();
  return {
    ops: new SqlPipelineOps(db),
    family: (o = {}) => w.family({ book_langs: o.book_langs, labs: o.labs }),
    async story(o) {
      const fam = o.family_id;
      const teller = await db.selectFrom("storytellers").select("id").where("family_id", "=", fam).executeTakeFirst();
      const st = teller?.id ?? (await w.teller(fam));
      const s = mkStory({
        id: randomUUID(),
        family_id: fam,
        storyteller_id: st,
        status: o.status as never,
        updated_at: o.updated_at,
        created_at: o.created_at ?? o.updated_at,
        error: o.error ?? null,
        parent_story_id: o.parent_story_id ?? null,
        kick_attempts: o.kick_attempts ?? 0,
        step_started_at: o.step_started_at ?? null,
      });
      await insertStory(s);
      return s.id;
    },
    async usage(storyId, status, error, at) {
      await db.insertInto("ai_usage").values({ step: "edit", provider: "mock", model: "m", status, error, story_id: storyId, created_at: at }).execute();
    },
    async read(id) {
      const r = await db.selectFrom("stories").select(["status", "error", "kick_attempts", "step_started_at"]).where("id", "=", id).executeTakeFirstOrThrow();
      return r;
    },
  };
}

describe.each([
  ["MemoryPipelineOps", memoryOps],
  ["SqlPipelineOps (PGlite)", sqlOps],
] as const)("PipelineOps: %s", (_name, make) => {
  // PGlite общий на файл, а запросы kick не ограничены семьёй: у каждого теста своя «сейчас», каждая следующая — раньше
  // предыдущей, поэтому чужие строки всегда новее границы «давно без движения» и в выборку не попадают.
  let anchor = Date.parse("2020-01-01T12:00:00.000Z");
  const clock = () => {
    anchor -= 30 * 86_400_000;
    const now = anchor;
    return { NOW: now, ago: (min: number) => iso(now - min * 60_000) };
  };

  it("stuckStories: статус из списка, давно без движения, старые первыми, предел; пустой список статусов — пусто", async () => {
    const { ago } = clock();
    const w = make();
    const f = await w.family();
    const a = await w.story({ family_id: f, status: "editing", updated_at: ago(10) });
    const b = await w.story({ family_id: f, status: "editing", updated_at: ago(1) }); // свежая
    await w.story({ family_id: f, status: "uploaded", updated_at: ago(30) }); // статус не из списка
    const d = await w.story({ family_id: f, status: "translating", updated_at: ago(20) });
    await w.story({ family_id: f, status: "ready", updated_at: ago(60) });
    const ids = (rows: { id: string }[]) => rows.map((r) => r.id);
    const q = { statuses: ["editing", "translating"], before: ago(5), limit: 10 };
    expect(ids(await w.ops.stuckStories(q))).toEqual([d, a]);
    expect(ids(await w.ops.stuckStories({ ...q, limit: 1 }))).toEqual([d]);
    expect(await w.ops.stuckStories({ ...q, statuses: [] })).toEqual([]);
    const row = (await w.ops.stuckStories(q))[0]!;
    expect(row).toEqual({ id: d, family_id: f, status: "translating", kick_attempts: 0, error: null });
    void b;
  });

  it("#1925: главы, которые ждут бюджета ИИ, — не застрявшие: у них своя выборка, старые первыми, предел", async () => {
    const { ago } = clock();
    const w = make();
    const f = await w.family();
    const plain = await w.story({ family_id: f, status: "editing", updated_at: ago(70) });
    const storage = await w.story({ family_id: f, status: "transcribing", updated_at: ago(80), error: STORAGE_WAIT });
    const b1 = await w.story({ family_id: f, status: "editing", updated_at: ago(90), error: BUDGET_WAIT });
    const b2 = await w.story({ family_id: f, status: "translating", updated_at: ago(100), error: BUDGET_WAIT });
    const c1 = await w.story({ family_id: f, status: "transcribing", updated_at: ago(110), error: CONSENT_WAIT }); // #1715: ждёт согласия семьи
    await w.story({ family_id: f, status: "editing", updated_at: ago(30), error: BUDGET_WAIT }); // пробовали меньше часа назад
    await w.story({ family_id: f, status: "failed", updated_at: ago(95), error: BUDGET_WAIT }); // не на шаге
    const statuses = ["transcribing", "editing", "translating"];
    const stuck = await w.ops.stuckStories({ statuses, before: ago(5), limit: 10 });
    expect(stuck.map((r) => r.id)).toEqual([storage, plain]);
    expect(stuck[0]!.error).toBe(STORAGE_WAIT);
    const q = { statuses, before: ago(60), limit: 10 };
    expect((await w.ops.budgetWaiting(q)).map((r) => r.id)).toEqual([c1, b2, b1]);
    expect((await w.ops.budgetWaiting({ ...q, limit: 1 })).map((r) => r.id)).toEqual([c1]);
    expect(await w.ops.budgetWaiting({ ...q, statuses: [] })).toEqual([]);
  });

  it("lateFailedStories: failed по перегрузке, не уточнения, не пробовали недавно, не старше окна, попыток меньше предела", async () => {
    const { ago } = clock();
    const w = make();
    const f = await w.family();
    const PREFIX = "Глава не собралась за";
    const ok = await w.story({ family_id: f, status: "failed", error: `${PREFIX} 3 попытки`, updated_at: ago(120), created_at: ago(300), kick_attempts: 4 });
    await w.story({ family_id: f, status: "failed", error: "Другая ошибка", updated_at: ago(120), created_at: ago(300) });
    await w.story({ family_id: f, status: "failed", error: `${PREFIX} 3 попытки`, updated_at: ago(120), created_at: ago(300), parent_story_id: ok });
    await w.story({ family_id: f, status: "failed", error: `${PREFIX} 3 попытки`, updated_at: ago(120), created_at: ago(300), kick_attempts: 9 });
    await w.story({ family_id: f, status: "failed", error: `${PREFIX} 3 попытки`, updated_at: ago(10), created_at: ago(300) }); // пробовали недавно
    await w.story({ family_id: f, status: "failed", error: `${PREFIX} 3 попытки`, updated_at: ago(120), created_at: ago(60 * 24 * 5) }); // старше окна
    const rows = await w.ops.lateFailedStories({ errorPrefix: PREFIX, retriedBefore: ago(60), createdAfter: ago(60 * 24 * 3), attemptsBelow: 9, limit: 10 });
    expect(rows.map((r) => r.id)).toEqual([ok]);
    expect(rows[0]).toMatchObject({ status: "failed", kick_attempts: 4, family_id: f });
  });

  it("lastAiFailure: последний сбой без ok и cache_hit; нет — null", async () => {
    const { ago } = clock();
    const w = make();
    const f = await w.family();
    const s = await w.story({ family_id: f, status: "editing", updated_at: ago(10) });
    expect(await w.ops.lastAiFailure(s)).toBeNull();
    await w.usage(s, "rate_limited", null, ago(9));
    await w.usage(s, "timeout", "deadline", ago(8));
    await w.usage(s, "ok", null, ago(7));
    await w.usage(s, "cache_hit", null, ago(6));
    expect(await w.ops.lastAiFailure(s)).toEqual({ status: "timeout", error: "deadline" });
  });

  it("failStory — только если статус тот же; claimAttempt берёт попытку один раз; setAttempts возвращает счётчик", async () => {
    const { ago } = clock();
    const w = make();
    const f = await w.family();
    const s = await w.story({ family_id: f, status: "editing", updated_at: ago(10), step_started_at: ago(10) });
    await w.ops.failStory(s, "translating", "не туда"); // сосед сдвинул статус — не трогаем
    expect(await w.read(s)).toMatchObject({ status: "editing", error: null });
    await w.ops.failStory(s, "editing", "Не собралась");
    expect(await w.read(s)).toMatchObject({ status: "failed", error: "Не собралась", step_started_at: null });

    const k = await w.story({ family_id: f, status: "editing", updated_at: ago(10) });
    expect(await w.ops.claimAttempt(k, 0, 1)).toBe(true);
    expect(await w.ops.claimAttempt(k, 0, 1)).toBe(false); // соседний запуск уже взял
    expect((await w.read(k)).kick_attempts).toBe(1);
    await w.ops.setAttempts(k, 0);
    expect((await w.read(k)).kick_attempts).toBe(0);
  });

  it("healCandidates: только семья, статусы из списка и давно без движения; пустой список статусов — пусто", async () => {
    const { NOW, ago } = clock();
    const w = make();
    const f = await w.family();
    const f2 = await w.family();
    const a = await w.story({ family_id: f, status: "editing", updated_at: ago(30), step_started_at: ago(30) });
    const b = await w.story({ family_id: f, status: "transcribing", updated_at: ago(20) });
    await w.story({ family_id: f, status: "editing", updated_at: ago(0.5) }); // свежая
    await w.story({ family_id: f, status: "ready", updated_at: ago(60) });
    await w.story({ family_id: f2, status: "editing", updated_at: ago(30) }); // чужая семья
    const q = { familyId: f, statuses: ["uploaded", "transcribing", "editing", "translating"], before: ago(1.5), limit: 8 };
    const rows = await w.ops.healCandidates(q);
    expect(rows.map((r) => r.id)).toEqual([a, b]);
    expect(rows[0]).toMatchObject({ status: "editing" });
    expect(Date.parse(rows[0]!.updated_at)).toBe(NOW - 30 * 60_000);
    expect(Date.parse(rows[0]!.step_started_at!)).toBe(NOW - 30 * 60_000);
    expect(rows[1]!.step_started_at).toBeNull();
    expect(await w.ops.healCandidates({ ...q, statuses: [] })).toEqual([]);
    expect(await w.ops.healCandidates({ ...q, limit: 1 })).toHaveLength(1);
  });

  it("familyLangs: строка семьи; нет семьи — null", async () => {
    const w = make();
    const f = await w.family({ book_langs: ["ru", "kk"], labs: ["lang_kk"] });
    expect(await w.ops.familyLangs(f)).toMatchObject({ id: f, book_langs: ["ru", "kk"], labs: ["lang_kk"] });
    expect(await w.ops.familyLangs(randomUUID())).toBeNull();
  });
});

// ------------------------------------------------------------------ выбор адаптера

describe("pipelineRepoOrNull() / pipelineOpsOrNull(): выбор адаптера", () => {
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
    return { repo: m.pipelineRepoOrNull("audio")?.constructor.name ?? null, ops: m.pipelineOpsOrNull()?.constructor.name ?? null };
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toEqual({ repo: "SqlPipelineRepo", ops: "SqlPipelineOps" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toEqual({ repo: "SupabasePipelineRepo", ops: "SupabasePipelineOps" });
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toEqual({ repo: null, ops: null });
  });

  it("В2: Production (pipeline: prod true) + DATABASE_URL → Kysely без repo_sql; без DATABASE_URL (e2e «как в проде») → supabase-js", async () => {
    const sqlWant = { repo: "SqlPipelineRepo", ops: "SqlPipelineOps" };
    const sbWant = { repo: "SupabasePipelineRepo", ops: "SupabasePipelineOps" };
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ FLAGS_ON: "none", DATABASE_URL: URL_, ...SB })).toEqual(sqlWant);
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toEqual(sbWant);
    expect(await pick({ FLAGS_ON: "none", ...SB })).toEqual(sbWant);
  });

  it("pipelineOps() без базы — исключение, как у getDb()", async () => {
    for (const k of ["DATABASE_URL", "FLAGS_ON", "VERCEL_ENV", "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) delete process.env[k];
    vi.resetModules();
    const m = await import("./index");
    expect(() => m.pipelineOps()).toThrow("Supabase не настроен");
  });
});
