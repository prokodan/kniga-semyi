// А3-4: область interview — контрактный тест «память = Kysely (PGlite)» для InterviewRepo (все операции области, включая
// состояние сессии sessions.state jsonb), особенности пути SQL (jsonb только через json(), NULL в nullable jsonb, numeric → число,
// граница «после последней записи» без потери микросекунд, откат в транзакции) и выбор адаптера.
// Все миграции прогоняются в PGlite, значения читаются теми же парсерами, что в pg (docs/REPOSITORY.md §3).
import { randomUUID } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { namesForTranslate } from "@/lib/pipeline/entities";
import type { SessionState } from "@/lib/interview/policy";
import { MemoryInterviewRepo, type InterviewRepo } from "@/lib/interview/repo";
import { json, withTx, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { StoryFact } from "@/lib/types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { loadNameHints } from "./names";
import { SqlInterviewRepo } from "./sql";
import { SupabaseInterviewRepo } from "./supabase";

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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const state = (over: Partial<SessionState> = {}): SessionState => ({ current_question_id: "childhood-01", ...over }) as SessionState;

type Seed = { name?: string; gender?: "f" | "m" | null; birthYear?: number | null; birthPlace?: string | null };
type Person = { name_ru: string; source: "auto" | "family"; alias?: boolean };
type Chapter = { block: string; gaps: { item: string; title?: string; questions?: string[] }[] };

/** Мир теста: репозиторий и то, чем он заводит данные (в памяти — поля репозитория, в базе — строки таблиц). */
type World = {
  repo: InterviewRepo;
  seed(o?: Seed): Promise<{ familyId: string; token: string; storytellerId: string }>;
  setFacts(storyId: string, facts: StoryFact[]): Promise<void>;
  /** Явное время записи: порядок «прошлых ответов» не зависит от разрешения часов базы. */
  setCreatedAt(storyId: string, iso: string): Promise<void>;
  setPeople(familyId: string, storytellerId: string, people: Person[]): Promise<void>;
  setChapters(familyId: string, storytellerId: string, chapters: Chapter[]): Promise<void>;
  setPacks(familyId: string, packs: string[]): Promise<void>;
  markPaid(familyId: string): Promise<void>;
  markEdited(familyId: string, storyId: string): Promise<void>;
};

function contract(name: string, make: () => Promise<World>) {
  describe(`InterviewRepo: ${name}`, () => {
    let w: World;
    let repo: InterviewRepo;
    beforeEach(async () => {
      w = await make();
      repo = w.repo;
    });

    async function newSession(storytellerId: string, familyId: string, st: SessionState = state(), mode: "family" | "kiosk" = "family") {
      return repo.createSession({ family_id: familyId, storyteller_id: storytellerId, mode, volunteer_id: null, state: st });
    }
    async function newStory(familyId: string, storytellerId: string, sessionId: string | null, questionId: string | null = "childhood-01", transcript: string | null = "Ответ.") {
      return repo.createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: sessionId, question_id: questionId, block: "childhood", transcript });
    }

    it("сессия: создание, чтение, нет сессии → null", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId, state({ answered_question_ids: ["a", "b"], recent_answers: [] }));
      expect(s).toMatchObject({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, ended_at: null });
      expect(s.state).toEqual({ current_question_id: "childhood-01", answered_question_ids: ["a", "b"], recent_answers: [] });
      expect(Date.parse(s.started_at)).toBeGreaterThan(Date.now() - 60_000);
      expect(await repo.getSession(s.id)).toEqual(s);
      expect(await repo.getSession(randomUUID())).toBeNull();
    });

    it("состояние сессии: вложенные объекты и массивы переживают запись; завершение ставит ended_at и не сбрасывается", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const next = state({
        answered_question_ids: ["childhood-01", "childhood-02"],
        asked_followups: [],
        name_check: { storyId: randomUUID(), heard: "Уштобе", guess: "Үштөбе" },
        spine: { packs: ["general", "koryo"], gender: "f", birth_year: 1948, slots: {}, name_asked: ["R3.name"] },
        pending_followup: "А что было дальше?",
        finished: false,
      } as Partial<SessionState>);
      await repo.saveState(s.id, next);
      const read = await repo.getSession(s.id);
      expect(read?.state).toEqual(next);
      expect(read?.ended_at).toBeNull();
      await repo.saveState(s.id, { ...next, finished: true, name_check: null }, true);
      const ended = await repo.getSession(s.id);
      expect(ended?.state).toEqual({ ...next, finished: true, name_check: null });
      expect(Date.parse(ended!.ended_at!)).toBeGreaterThan(Date.now() - 60_000);
      await repo.saveState(s.id, { ...next, finished: true });
      expect((await repo.getSession(s.id))?.ended_at).toBe(ended!.ended_at);
    });

    it("история: черновик → значения по умолчанию; чтение; нет истории → null", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "childhood-02", "Родилась в деревне.");
      expect(a).toMatchObject({
        family_id: familyId,
        storyteller_id: storytellerId,
        session_id: s.id,
        question_id: "childhood-02",
        block: "childhood",
        transcript: "Родилась в деревне.",
        status: "uploaded",
        parent_story_id: null,
        audio_url: null,
        duration_sec: null,
        text_ru: null,
        followups: [],
        facts: [],
        error: null,
      });
      expect(await repo.getStory(a.id)).toEqual(a);
      expect(await repo.getStory(randomUUID())).toBeNull();
    });

    it("история: обновление — уточнения, отложенное уточнение, разметка тем, статус; null снимает значение", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id);
      const followups = [{ question: "А потом?", answer: "Переехали.", at: "2026-12-10T05:00:00.000Z" }];
      await repo.updateStory(a.id, {
        followups: followups as never,
        transcript: "Новый текст.",
        question_text: "Расскажите о детстве",
        addition_pending: true,
        deferred_followup: { status: "ask", text: "Где это было?", question_id: "childhood-01" } as never,
        touched: [{ id: "R3.name", how: "named" }] as never,
        status: "editing",
      });
      let got = (await repo.getStory(a.id))!;
      expect(got).toMatchObject({ transcript: "Новый текст.", question_text: "Расскажите о детстве", addition_pending: true, status: "editing" });
      expect(got.followups).toEqual(followups);
      expect(got.deferred_followup).toEqual({ status: "ask", text: "Где это было?", question_id: "childhood-01" });
      expect(got.touched).toEqual([{ id: "R3.name", how: "named" }]);
      expect(Date.parse(got.updated_at)).toBeGreaterThanOrEqual(Date.parse(a.updated_at));
      await repo.updateStory(a.id, { deferred_followup: null, touched: null, followups: [] });
      got = (await repo.getStory(a.id))!;
      expect(got.deferred_followup ?? null).toBeNull();
      expect(got.touched ?? null).toBeNull();
      expect(got.followups).toEqual([]);
      expect(got.transcript).toBe("Новый текст."); // не тронутые поля остаются
    });

    it("рассказчик принадлежит семье; ссылка семьи; имя рассказчика", async () => {
      const mine = await w.seed({ name: "Мария" });
      const other = await w.seed({ name: "Чужая" });
      expect(await repo.storytellerBelongs(mine.familyId, mine.storytellerId)).toBe(true);
      expect(await repo.storytellerBelongs(mine.familyId, other.storytellerId)).toBe(false);
      expect(await repo.checkFamilyToken(mine.familyId, mine.token)).toBe(true);
      expect(await repo.checkFamilyToken(mine.familyId, other.token)).toBe(false);
      expect(await repo.checkFamilyToken(mine.familyId, "")).toBe(false);
      expect(await repo.storytellerName!(mine.storytellerId)).toBe("Мария");
      expect(await repo.storytellerName!(randomUUID())).toBe("");
    });

    it("карточка рассказчика: пол, год и место рождения; нет рассказчика → null", async () => {
      const f = await w.seed({ gender: "f", birthYear: 1948, birthPlace: "  Уштобе " });
      expect(await repo.storytellerCard!(f.storytellerId)).toEqual({ gender: "f", birthYear: 1948, birthPlace: "Уштобе" });
      const bare = await w.seed({ gender: null, birthYear: null, birthPlace: null });
      expect(await repo.storytellerCard!(bare.storytellerId)).toEqual({ gender: null, birthYear: null });
      expect(await repo.storytellerCard!(randomUUID())).toBeNull();
    });

    it("подтверждённые имена: правка семьи, без авто-записей, мест и скрытых псевдонимов", async () => {
      const { familyId, storytellerId } = await w.seed();
      expect(await repo.confirmedNames!(storytellerId)).toEqual([]);
      await w.setPeople(familyId, storytellerId, [
        { name_ru: "Зейнеп", source: "family" },
        { name_ru: "Зейнеп қызы", source: "auto", alias: true },
        { name_ru: "Сауле", source: "auto" },
        { name_ru: "  Нурлан  ", source: "family" },
      ]);
      expect((await repo.confirmedNames!(storytellerId)).sort()).toEqual(["Зейнеп", "Нурлан"]);
    });

    it("отвеченные вопросы: основные рассказы без skipped, уточнений и записей без вопроса", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "childhood-01");
      const skipped = await newStory(familyId, storytellerId, s.id, "childhood-02");
      await repo.updateStory(skipped.id, { status: "skipped" });
      await newStory(familyId, storytellerId, s.id, null);
      const child = await newStory(familyId, storytellerId, s.id, "childhood-03");
      await repo.updateStory(child.id, { parent_story_id: a.id });
      await newStory(familyId, storytellerId, s.id, "youth-01");
      expect((await repo.answeredQuestionIds!(storytellerId)).sort()).toEqual(["childhood-01", "youth-01"]);
      expect(await repo.answeredQuestionIds!(randomUUID())).toEqual([]);
    });

    it("прошлые ответы: от старых к новым, ответ + уточнения, без skipped и уточнений; не больше 30", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const first = await newStory(familyId, storytellerId, s.id, "q-1", "Первый.");
      await repo.updateStory(first.id, { followups: [{ question: "?", answer: "Уточнение.", at: "2026-12-10T05:00:00.000Z" }] as never });
      const gone = await newStory(familyId, storytellerId, s.id, "q-2", "Пропущено.");
      await repo.updateStory(gone.id, { status: "skipped" });
      await newStory(familyId, storytellerId, s.id, "q-3", "Третий.");
      expect(await repo.earlierAnswers!(storytellerId)).toEqual(["Первый. Уточнение.", "Третий."]);
      const stories = await repo.earlierStories!(storytellerId);
      expect(stories.map((x) => x.answer)).toEqual(["Первый. Уточнение.", "Третий."]);
      expect(stories.every((x) => x.touched === null)).toBe(true);
      // 31 подряд созданных записей: время задаём явно (по секунде), иначе в одну миллисекунду порядок не определён (#1031);
      // все позже «Первого» и «Третьего», созданных по часам базы
      const base = Date.now() + 60_000;
      for (let i = 0; i < 31; i++) {
        const story = await newStory(familyId, storytellerId, s.id, `many-${i}`, `Ответ ${i}.`);
        await w.setCreatedAt(story.id, new Date(base + i * 1000).toISOString());
      }
      const many = await repo.earlierAnswers!(storytellerId);
      expect(many).toHaveLength(30);
      expect(many.at(-1)).toBe("Ответ 30.");
      expect(many[0]).toBe("Ответ 1.");
    });

    it("прошлые рассказы с разметкой: touched приходит вместе с ответом", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "q-1", "Про войну.");
      await repo.updateStory(a.id, { touched: [{ id: "R5.war", how: "told" }] as never });
      expect(await repo.earlierStories!(storytellerId)).toEqual([{ answer: "Про войну.", touched: [{ id: "R5.war", how: "told" }] }]);
    });

    it("события прошлых глав: из facts (с годом), без skipped", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "q-1");
      const skipped = await newStory(familyId, storytellerId, s.id, "q-2");
      await repo.updateStory(skipped.id, { status: "skipped" });
      await w.setFacts(a.id, [
        { type: "event", value: "депортация", year: 1937 },
        { type: "event", value: "война" },
        { type: "place", value: "Уштобе" },
      ] as StoryFact[]);
      await w.setFacts(skipped.id, [{ type: "event", value: "не должно попасть" }] as StoryFact[]);
      expect((await repo.earlierEvents!(storytellerId)).sort()).toEqual(["война", "депортация 1937"]);
    });

    it("отложенные уточнения: только status ask у основных рассказов, от старых к новым", async () => {
      const { familyId, storytellerId } = await w.seed();
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "q-1");
      const b = await newStory(familyId, storytellerId, s.id, "q-2");
      const c = await newStory(familyId, storytellerId, s.id, "q-3");
      const d = await newStory(familyId, storytellerId, s.id, "q-4");
      await repo.updateStory(a.id, { deferred_followup: { status: "ask", text: " Первое? " } as never });
      await repo.updateStory(b.id, { deferred_followup: { status: "done", text: "Закрыто." } as never });
      await repo.updateStory(c.id, { deferred_followup: { status: "ask", text: "Третье?", question_id: "other-1" } as never });
      await repo.updateStory(d.id, { deferred_followup: { status: "ask", text: "Уточнение?" } as never, parent_story_id: a.id });
      expect(await repo.deferredFollowups!(storytellerId)).toEqual([
        { storyId: a.id, questionId: "q-1", text: "Первое?" },
        { storyId: c.id, questionId: "other-1", text: "Третье?" },
      ]);
    });

    it("сессия для продолжения: последняя запись → её сессия; закрыта — открытая начатая после записи; чужие режимы и завершённые — нет", async () => {
      if ("resume" in repo) (repo as MemoryInterviewRepo).resume = true;
      const { familyId, storytellerId } = await w.seed();
      expect(await repo.resumableSession!(storytellerId)).toBeNull();
      const s1 = await newSession(storytellerId, familyId);
      expect((await repo.resumableSession!(storytellerId))?.id).toBe(s1.id); // только открыли, записей нет
      await sleep(5);
      await newStory(familyId, storytellerId, s1.id);
      expect((await repo.resumableSession!(storytellerId))?.id).toBe(s1.id); // сессия последней записи
      await repo.saveState(s1.id, state({ finished: true }), true);
      expect(await repo.resumableSession!(storytellerId)).toBeNull(); // последняя сессия завершена, других нет
      await sleep(5);
      await newSession(storytellerId, familyId, state(), "kiosk");
      await newSession(storytellerId, familyId, state({ current_question_id: undefined }));
      await newSession(storytellerId, familyId, state({ finished: true }));
      expect(await repo.resumableSession!(storytellerId)).toBeNull(); // киоск, без вопроса и завершённая по состоянию — не продолжаем
      await sleep(5);
      const s5 = await newSession(storytellerId, familyId);
      expect((await repo.resumableSession!(storytellerId))?.id).toBe(s5.id);
    });

    it("костяк последней сессии и пройденное во всех сессиях", async () => {
      const { familyId, storytellerId } = await w.seed();
      expect(await repo.lastSpine!(storytellerId)).toBeNull();
      expect(await repo.pastProgress!(storytellerId)).toEqual({ skipped: [], covered: [], blocks: [] });
      await newSession(storytellerId, familyId, state({ spine: { gender: "f", birth_year: 1940 } as never, skipped_question_ids: ["a"], covered_question_ids: ["x"], covered_blocks: ["childhood"] } as never));
      await sleep(5);
      await newSession(storytellerId, familyId, state({ skipped_question_ids: ["a", "b"], covered_question_ids: ["y"] } as never));
      await sleep(5);
      await newSession(storytellerId, familyId, state({ spine: { gender: "m", birth_year: 1950 } as never }));
      await sleep(5);
      await newSession(storytellerId, familyId, state());
      expect(await repo.lastSpine!(storytellerId)).toEqual({ gender: "m", birth_year: 1950 });
      const past = await repo.pastProgress!(storytellerId);
      expect(past.skipped.sort()).toEqual(["a", "b"]);
      expect(past.covered.sort()).toEqual(["x", "y"]);
      expect(past.blocks).toEqual(["childhood"]);
    });

    it("оплата книги: нет заказа — не оплачена; заказ книги — оплачена; чужая семья — нет", async () => {
      const mine = await w.seed();
      const other = await w.seed();
      expect(await repo.bookPaid!(mine.familyId)).toBe(false);
      await w.markPaid(mine.familyId);
      expect(await repo.bookPaid!(mine.familyId)).toBe(true);
      expect(await repo.bookPaid!(other.familyId)).toBe(false);
    });

    it("пробелы глав и основные рассказы для вопросов по пробелам", async () => {
      const { familyId, storytellerId } = await w.seed();
      expect(await repo.gapSource!(storytellerId)).toEqual({ chapters: [], stories: [] });
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id, "q-1", "Про дом.");
      await repo.updateStory(a.id, { followups: [{ question: "?", answer: "Большой.", at: "2026-12-10T05:00:00.000Z" }] as never });
      const child = await newStory(familyId, storytellerId, s.id, "q-2", "Уточнение голосом.");
      await repo.updateStory(child.id, { parent_story_id: a.id });
      const b = await newStory(familyId, storytellerId, s.id, "q-3", "Про школу.");
      await repo.updateStory(b.id, { status: "skipped" });
      await w.setChapters(familyId, storytellerId, [{ block: "childhood", gaps: [{ item: "R3.name", title: "Имя матери", questions: ["Как её звали?"] }] }]);
      const src = await repo.gapSource!(storytellerId);
      expect(src.chapters).toEqual([{ block: "childhood", gaps: [{ item: "R3.name", title: "Имя матери", questions: ["Как её звали?"] }] }]);
      expect(src.stories).toEqual([
        { id: a.id, questionId: "q-1", status: "uploaded", answer: "Про дом. Большой." },
        { id: b.id, questionId: "q-3", status: "skipped", answer: "Про школу." },
      ]);
    });

    it("культурные пакеты семьи и правка главы семьёй", async () => {
      const { familyId, storytellerId } = await w.seed();
      expect(await repo.culturePacks!(randomUUID())).toBeNull();
      await w.setPacks(familyId, ["general", "koryo"]);
      expect(await repo.culturePacks!(familyId)).toEqual(["general", "koryo"]);
      const s = await newSession(storytellerId, familyId);
      const a = await newStory(familyId, storytellerId, s.id);
      expect(await repo.familyEdited!(a.id)).toBe(false);
      await w.markEdited(familyId, a.id);
      expect(await repo.familyEdited!(a.id)).toBe(true);
    });

    it("подсказки имён: имя рассказчика среди подсказок", async () => {
      const { storytellerId } = await w.seed({ name: "Зейнеп" });
      const hints = await repo.nameHints!(storytellerId);
      expect(hints).toContain("Зейнеп");
      expect(new Set(hints).size).toBe(hints.length);
    });
  });
}

// ---------------------------------------------------------------- память

contract("память", async () => {
  const repo = new MemoryInterviewRepo();
  const families = new Map<string, string>(); // storytellerId → familyId
  const world: World = {
    repo,
    async seed(o = {}) {
      const familyId = randomUUID();
      const storytellerId = randomUUID();
      const token = randomUUID().replaceAll("-", "");
      repo.addFamily(familyId, token, [storytellerId]);
      families.set(storytellerId, familyId);
      repo.names.set(storytellerId, o.name ?? "Рассказчик");
      const birthPlace = o.birthPlace?.trim() || null;
      repo.cards.set(storytellerId, { gender: o.gender ?? null, birthYear: o.birthYear ?? null, ...(birthPlace ? { birthPlace } : {}) });
      return { familyId, token, storytellerId };
    },
    async setFacts(storyId, facts) {
      repo.stories.get(storyId)!.facts = facts;
    },
    async setCreatedAt(storyId, iso) {
      repo.stories.get(storyId)!.created_at = iso;
    },
    async setPeople(_familyId, storytellerId, people) {
      repo.confirmed.set(
        storytellerId,
        people.filter((p) => p.source === "family" && !p.alias && p.name_ru.trim()).map((p) => p.name_ru.trim()),
      );
    },
    async setChapters(_familyId, storytellerId, chapters) {
      repo.chapters.set(storytellerId, chapters as never);
    },
    async setPacks(familyId, packs) {
      repo.packs.set(familyId, packs);
    },
    async markPaid(familyId) {
      repo.paywall = true;
      repo.paid.add(familyId);
    },
    async markEdited(_familyId, storyId) {
      repo.edited.add(storyId);
    },
  };
  repo.paywall = true; // как в базе: без заказа книга не оплачена
  return world;
});

// ---------------------------------------------------------------- Kysely (PGlite)

async function sqlWorld(): Promise<World> {
  await db.deleteFrom("families").execute();
  const repo = new SqlInterviewRepo(db);
  return {
    repo,
    async seed(o = {}) {
      const token = randomUUID().replaceAll("-", "");
      const f = await db.insertInto("families").values({ name: "Семья Т.", access_token: token }).returning("id").executeTakeFirstOrThrow();
      const st = await db
        .insertInto("storytellers")
        .values({ family_id: f.id, name: o.name ?? "Рассказчик", gender: o.gender ?? null, birth_year: o.birthYear ?? null, birth_place: o.birthPlace ?? null })
        .returning("id")
        .executeTakeFirstOrThrow();
      return { familyId: f.id, token, storytellerId: st.id };
    },
    async setFacts(storyId, facts) {
      await db.updateTable("stories").set({ facts: json(facts) }).where("id", "=", storyId).execute();
    },
    async setCreatedAt(storyId, iso) {
      await db.updateTable("stories").set({ created_at: iso }).where("id", "=", storyId).execute();
    },
    async setPeople(familyId, _storytellerId, people) {
      let anchor: string | null = null;
      for (const p of people) {
        const row = await db
          .insertInto("family_entities")
          .values({ family_id: familyId, kind: "person", name_ru: p.name_ru, source: p.source, same_as: p.alias ? anchor : null })
          .returning("id")
          .executeTakeFirstOrThrow();
        if (!p.alias && !anchor) anchor = row.id;
      }
    },
    async setChapters(familyId, storytellerId, chapters) {
      for (const c of chapters) {
        await db
          .insertInto("book_chapters")
          .values({ family_id: familyId, storyteller_id: storytellerId, block: c.block, source_hash: "h", gaps: json(c.gaps) })
          .execute();
      }
    },
    async setPacks(familyId, packs) {
      await db.updateTable("families").set({ culture_packs: packs }).where("id", "=", familyId).execute();
    },
    async markPaid(familyId) {
      await db.insertInto("demo_orders").values({ family_id: familyId, product: "digital", amount_kzt: 1000, status: "paid_demo" }).execute();
    },
    async markEdited(_familyId, storyId) {
      await db.insertInto("story_texts").values({ story_id: storyId, lang: "ru", text: "Правка семьи.", origin: "family" }).execute();
    },
  };
}
contract("Kysely (PGlite)", sqlWorld);

// ---------------------------------------------------------------- особенности пути SQL

describe("SqlInterviewRepo: особенности пути SQL", () => {
  let w: World;
  beforeEach(async () => {
    w = await sqlWorld();
  });
  const repo = () => w.repo;
  const one = async <T>(q: string, args: unknown[] = []) => (await pg.query<T>(q, args)).rows[0]!;

  it("прошлые ответы: при одинаковом created_at порядок задаёт id — один и тот же при каждом запросе (#1031)", async () => {
    const { familyId, storytellerId } = await w.seed();
    const ids: Record<string, string> = {};
    for (const t of ["А.", "Б.", "В.", "Г."]) {
      const story = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: null, question_id: `q-${t}`, block: "childhood", transcript: t });
      ids[story.id] = t;
    }
    await pg.query("update stories set created_at = '2026-12-10 10:00:00.123900+00' where storyteller_id = $1", [storytellerId]);
    const expected = Object.keys(ids)
      .sort()
      .map((id) => ids[id]);
    for (let i = 0; i < 3; i++) {
      expect(await repo().earlierAnswers!(storytellerId)).toEqual(expected);
      expect((await repo().earlierStories!(storytellerId)).map((x) => x.answer)).toEqual(expected);
    }
  });

  it("остальные запросы stories по created_at: при одинаковом времени порядок задаёт id (#1034)", async () => {
    const { familyId, storytellerId } = await w.seed();
    const mk = async (n: number) => {
      const session = await repo().createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state() });
      const story = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: session.id, question_id: `q-${n}`, block: "childhood", transcript: `Т${n}.` });
      return { session: session.id, story: story.id };
    };
    const made = [];
    for (let i = 0; i < 4; i++) made.push(await mk(i));
    await pg.query("update stories set created_at = '2026-12-10 10:00:00.123900+00', deferred_followup = $2::jsonb where storyteller_id = $1", [storytellerId, JSON.stringify({ status: "ask", text: "Уточнить?" })]);
    const ids = made.map((m) => m.story).sort();
    for (let i = 0; i < 3; i++) {
      // пробелы: от старых к новым, при равенстве — по id по возрастанию
      expect((await repo().gapSource!(storytellerId)).stories.map((x) => x.id)).toEqual(ids);
      // отложенные уточнения — так же
      expect((await repo().deferredFollowups!(storytellerId)).map((x) => x.storyId)).toEqual(ids);
      // сессия для продолжения: «последняя запись» при равенстве — с наибольшим id
      const last = made.find((m) => m.story === ids.at(-1))!;
      expect((await repo().resumableSession!(storytellerId))?.id).toBe(last.session);
    }
  });

  it("подсказки имён: лимит 30 историй при одинаковом created_at отсекает записи с меньшим id (#1034)", async () => {
    const { familyId, storytellerId } = await w.seed();
    const byId: Record<string, string> = {};
    for (let i = 0; i < 31; i++) {
      const story = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: null, question_id: `q-${i}`, block: "childhood", transcript: "т" });
      await repo().updateStory(story.id, { status: "ready" });
      await w.setFacts(story.id, [{ type: "place", value: `Место${String(i).padStart(2, "0")}` }] as StoryFact[]);
      byId[story.id] = `Место${String(i).padStart(2, "0")}`;
    }
    await pg.query("update stories set created_at = '2026-12-10 10:00:00.123900+00' where storyteller_id = $1", [storytellerId]);
    const sorted = Object.keys(byId).sort();
    for (let i = 0; i < 3; i++) {
      const hints = await repo().nameHints!(storytellerId);
      expect(hints).not.toContain(byId[sorted[0]!]);
      for (const id of sorted.slice(1)) expect(hints).toContain(byId[id]);
    }
  });

  it("состояние сессии пишется как jsonb: объект — object, массивы — array (не массив Postgres)", async () => {
    const { familyId, storytellerId } = await w.seed();
    const s = await repo().createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state({ answered_question_ids: ["a"] }) });
    await repo().saveState(s.id, state({ answered_question_ids: ["a", "b"], asked_followups: [] }));
    const r = await one<{ t: string; a: string; e: string }>(
      "select jsonb_typeof(state) t, jsonb_typeof(state->'answered_question_ids') a, jsonb_typeof(state->'asked_followups') e from sessions where id = $1",
      [s.id],
    );
    expect(r).toEqual({ t: "object", a: "array", e: "array" });
  });

  it("null в nullable jsonb — настоящий NULL, а не jsonb 'null'; followups — массив", async () => {
    const { familyId, storytellerId } = await w.seed();
    const a = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: null, question_id: "q", block: "childhood", transcript: "т" });
    await repo().updateStory(a.id, { deferred_followup: { status: "ask", text: "?" } as never, touched: [] as never, followups: [{ question: "?", answer: "!", at: "2026-12-10T05:00:00.000Z" }] as never });
    await repo().updateStory(a.id, { deferred_followup: null, touched: null });
    const r = await one<{ d: boolean; t: boolean; f: string }>(
      "select deferred_followup is null d, touched is null t, jsonb_typeof(followups) f from stories where id = $1",
      [a.id],
    );
    expect(r).toEqual({ d: true, t: true, f: "array" });
  });

  it("undefined в патче не затирает поля (как выбрасывал supabase-js)", async () => {
    const { familyId, storytellerId } = await w.seed();
    const a = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: null, question_id: "q", block: "childhood", transcript: "было" });
    await repo().updateStory(a.id, { transcript: undefined, status: "editing" });
    expect(await repo().getStory(a.id)).toMatchObject({ transcript: "было", status: "editing" });
  });

  it("stories.duration_sec (numeric) приходит числом, не строкой", async () => {
    const { familyId, storytellerId } = await w.seed();
    const a = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: null, question_id: "q", block: "childhood", transcript: "т" });
    await db.updateTable("stories").set({ duration_sec: 61.5 }).where("id", "=", a.id).execute();
    const got = await repo().getStory(a.id);
    expect(got?.duration_sec).toBe(61.5);
    expect(typeof got?.duration_sec).toBe("number");
  });

  it("«начатая после последней записи» считается в базе: усечение микросекунд до мс не пускает сессию, начатую раньше записи", async () => {
    const { familyId, storytellerId } = await w.seed();
    const ended = await repo().createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state({ finished: true }) });
    const early = await repo().createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state() });
    const a = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: ended.id, question_id: "q", block: "childhood", transcript: "т" });
    await pg.query("update sessions set ended_at = now() where id = $1", [ended.id]);
    // запись — в ту же миллисекунду, но позже сессии на микросекунды
    await pg.query("update stories set created_at = '2026-12-10 10:00:00.123900+00' where id = $1", [a.id]);
    await pg.query("update sessions set started_at = '2026-12-10 10:00:00.123500+00' where id = $1", [early.id]);
    expect(await repo().resumableSession!(storytellerId)).toBeNull();
    await pg.query("update sessions set started_at = '2026-12-10 10:00:00.123950+00' where id = $1", [early.id]);
    expect((await repo().resumableSession!(storytellerId))?.id).toBe(early.id);
  });

  it("словарь для строки вопроса: корейские и казахские написания — как у чистых функций", async () => {
    const { familyId } = await w.seed();
    await db
      .insertInto("family_entities")
      .values([
        { family_id: familyId, kind: "person", name_ru: "Мария", name_ko: "마리아", name_kk: "Мәриям", source: "family" },
        { family_id: familyId, kind: "place", name_ru: "Уштобе", name_ko: null, name_kk: "Үштөбе", source: "auto" },
        { family_id: familyId, kind: "person", name_ru: "Без написания", source: "auto" },
      ])
      .execute();
    const r = await repo().lineNames!(familyId, ["ko", "kk"]);
    expect(r.ko).toEqual(namesForTranslate([{ name_ru: "Мария", name_ko: "마리아", source: "family", story_ids: [], updated_at: "" }]));
    expect(r.kk?.map((p) => p.ru).sort()).toEqual(["Мария", "Уштобе"]);
    expect(await repo().lineNames!(familyId, ["ko"])).not.toHaveProperty("kk");
    expect(await repo().lineNames!(randomUUID(), ["ko", "kk"])).toEqual({ ko: [], kk: [] });
  });

  it("подсказки имён: карточка, место, словарь семьи (без псевдонимов), факты прошлых глав и название семьи", async () => {
    const { familyId, storytellerId } = await w.seed({ name: "Зейнеп", birthPlace: "Кзыл-Орда" });
    await db.updateTable("families").set({ name: "Семья Ахметовых" }).where("id", "=", familyId).execute();
    const main = await db.insertInto("family_entities").values({ family_id: familyId, kind: "person", name_ru: "Нурлан", source: "family" }).returning("id").executeTakeFirstOrThrow();
    await db.insertInto("family_entities").values({ family_id: familyId, kind: "person", name_ru: "Нурлан-старый", source: "auto", same_as: main.id }).execute();
    const s = await repo().createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state() });
    const a = await repo().createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: s.id, question_id: "q", block: "childhood", transcript: "т" });
    await repo().updateStory(a.id, { status: "ready" });
    await w.setFacts(a.id, [{ type: "place", value: "Арал" }, { type: "event", value: "война" }] as StoryFact[]);
    const hints = await repo().nameHints!(storytellerId);
    expect(hints).toEqual(expect.arrayContaining(["Зейнеп", "Кзыл-Орда", "Нурлан", "Арал", "Ахметовых"]));
    expect(hints).not.toContain("Нурлан-старый");
    expect(hints).not.toContain("война");
  });

  it("контекст флага семьи: labs и source; нет семьи → null", async () => {
    const { familyId } = await w.seed();
    await db.updateTable("families").set({ labs: ["lang_kk"], source: "kiosk" }).where("id", "=", familyId).execute();
    expect(await (repo() as SqlInterviewRepo).familySource(familyId)).toEqual({ labs: ["lang_kk"], source: "kiosk" });
    expect(await (repo() as SqlInterviewRepo).familySource(randomUUID())).toBeNull();
  });

  it("пробелы глав: неудавшиеся главы не берём", async () => {
    const { familyId, storytellerId } = await w.seed();
    await w.setChapters(familyId, storytellerId, [
      { block: "childhood", gaps: [{ item: "R3.name" }] },
      { block: "youth", gaps: [{ item: "R4.place" }] },
    ]);
    await pg.query("update book_chapters set status = 'failed' where block = 'youth'");
    expect((await repo().gapSource!(storytellerId)).chapters.map((c) => c.block)).toEqual(["childhood"]);
  });

  it("ошибки базы — «<что>: <текст>» без данных семьи; сбой чтения подсказок не роняет интервью", async () => {
    await expect(repo().getSession("не-uuid")).rejects.toThrow(/^чтение сессии: /);
    await expect(repo().getStory("не-uuid")).rejects.toThrow(/^чтение истории: /);
    expect(await repo().storytellerName!("не-uuid")).toBe("");
    expect(await repo().storytellerCard!("не-uuid")).toBeNull();
    expect(await repo().confirmedNames!("не-uuid")).toEqual([]);
    expect(await repo().nameHints!("не-uuid")).toEqual(expect.any(Array)); // подсказки без базы — словарь пакетов
    expect(await repo().familyEdited!("не-uuid")).toBe(false);
    expect(await repo().culturePacks!("не-uuid")).toBeNull();
  });

  it("в транзакции: сессия и история откатываются вместе; внутри чужой транзакции метод видит свои записи", async () => {
    const { familyId, storytellerId } = await w.seed();
    const count = async () => ({
      s: (await one<{ n: number }>("select count(*)::int n from sessions")).n,
      st: (await one<{ n: number }>("select count(*)::int n from stories")).n,
    });
    const before = await count();
    await expect(
      withTx(db, async (tx) => {
        const r = new SqlInterviewRepo(tx);
        const s = await r.createSession({ family_id: familyId, storyteller_id: storytellerId, mode: "family", volunteer_id: null, state: state() });
        const a = await r.createStory({ family_id: familyId, storyteller_id: storytellerId, session_id: s.id, question_id: "q", block: "childhood", transcript: "т" });
        expect((await r.getStory(a.id))?.id).toBe(a.id);
        throw new Error("сбой на середине");
      }),
    ).rejects.toThrow("сбой на середине");
    expect(await count()).toEqual(before);
  });
});

// ---------------------------------------------------------------- выбор адаптера

describe("interviewRepo(): выбор адаптера", () => {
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
    return m.interviewRepo()?.constructor.name ?? null;
  }
  const URL_ = "postgres://u:p@aws-0-eu-central-1.pooler.supabase.com:6543/postgres";
  const SB = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdefghij.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-key-for-test" };

  it("Preview (FLAGS_ON=*) + DATABASE_URL → Kysely; без DATABASE_URL → supabase-js; без базы → null", async () => {
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", DATABASE_URL: URL_, ...SB })).toBe("SqlInterviewRepo");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*", ...SB })).toBe("SupabaseInterviewRepo");
    expect(await pick({ VERCEL_ENV: "preview", FLAGS_ON: "*" })).toBeNull();
  });

  it("В2: Production (interview: prod true) + DATABASE_URL → Kysely без repo_sql; без DATABASE_URL → supabase-js", async () => {
    expect(await pick({ VERCEL_ENV: "production", DATABASE_URL: URL_, ...SB })).toBe("SqlInterviewRepo");
    expect(await pick({ VERCEL_ENV: "production", FLAGS_ON: "bot_v2", DATABASE_URL: URL_, ...SB })).toBe("SqlInterviewRepo");
    expect(await pick({ VERCEL_ENV: "production", ...SB })).toBe("SupabaseInterviewRepo");
  });
});

// #1034: путь supabase-js не гоняется на настоящей базе — проверяем сами запросы: у каждого запроса к stories, где порядок задаёт
// created_at, сразу за ним идёт id в том же направлении.
describe("SupabaseInterviewRepo: вторичный ключ id у запросов stories (#1034)", () => {
  type Order = { column: string; ascending: boolean };
  function recordingClient() {
    const storiesQueries: Order[][] = [];
    const builder = (orders: Order[] | null): unknown => {
      const proxy: unknown = new Proxy(() => {}, {
        get(_t, prop) {
          if (prop === "then") return (res: (v: unknown) => void) => res({ data: [], error: null });
          if (prop === "maybeSingle" || prop === "single") return async () => ({ data: null, error: null });
          if (prop === "order") return (column: string, o?: { ascending?: boolean }) => (orders?.push({ column, ascending: o?.ascending ?? true }), proxy);
          return () => proxy;
        },
      });
      return proxy;
    };
    const client = {
      from(table: string) {
        if (table !== "stories") return builder(null);
        const orders: Order[] = [];
        storiesQueries.push(orders);
        return builder(orders);
      },
    } as unknown as SupabaseClient;
    return { client, storiesQueries };
  }

  it("resumableSession, gapSource, deferredFollowups, earlier*, подсказки имён — после created_at идёт id в том же направлении", async () => {
    const { client, storiesQueries } = recordingClient();
    const repo = new SupabaseInterviewRepo(client);
    const t = "00000000-0000-4000-8000-000000000000";
    await repo.resumableSession!(t);
    await repo.gapSource!(t);
    await repo.deferredFollowups!(t);
    await repo.earlierAnswers!(t);
    await repo.earlierStories!(t);
    await repo.earlierEvents!(t);
    await loadNameHints(client, t);
    expect(storiesQueries.length).toBeGreaterThanOrEqual(7);
    for (const orders of storiesQueries) {
      const i = orders.findIndex((o) => o.column === "created_at");
      if (i === -1) continue;
      expect(orders[i + 1], JSON.stringify(orders)).toEqual({ column: "id", ascending: orders[i]!.ascending });
    }
  });
});
