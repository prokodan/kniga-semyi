// В1a (#1486, флаг book_editions): версии книги — профиль (content/editions.ts) и интервью по нему. Матрица: версия ×
// язык рассказа (5) × пакет традиций. Настоящий движок интервью на хранилище в памяти, ИИ — заглушка проекта (mock).
//   • каждая версия — верный набор вопросов и глав на 5 языках; «Корни» одинаковы для всех;
//   • семья без версии (и флаг выключен) — байт в байт как до В1;
//   • апгрейд short → standard → full посреди интервью — новые вопросы и в пройденных главах, записанное не теряется.
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  EDITION_PROFILES,
  EDITIONS,
  FREE_CHAPTER,
  LEGACY_FOLLOWUPS,
  addedByUpgrade,
  canUpgrade,
  chapterOf,
  editionOf,
  editionOfSku,
  profileOf,
  questionInEdition,
  upgradeNotice,
  type Edition,
} from "@/content/editions";
import { PACK_SUFFIX } from "@/content/packs";
import { spineFor } from "@/content/questions/spine";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { bankForEdition, bankForPacks } from "@/lib/interview/bank";
import { createInterview, type AnswerResult, type InterviewDeps } from "@/lib/interview/engine";
import type { PhraseLang } from "@/lib/interview/phrases";
import { MAX_FOLLOWUPS, endsWithNextQuestion, asksNextQuestion, maxFollowupsOf, type SessionState } from "@/lib/interview/policy";
import { MemoryInterviewRepo } from "@/lib/interview/repo";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { PACKS, STORY_LANGS, packsOf, type Pack, type StoryLang } from "./dims";

beforeEach(() => {
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

// ТР4 (#1547): + tr — названия версий и глав на шести языках
const LANG_KEYS = ["ru", "ko", "kk", "en", "uk", "tr"] as const;

// ── Профиль ─────────────────────────────────────────────────────────────────────────────────────

describe("В1a · профиль версии — данные", () => {
  it("Короткая — 5 глав, Стандарт и Полная — 8; главы покрывают все разделы карты жизни по порядку, каждый один раз", () => {
    expect(EDITION_PROFILES.short.chapters.map((c) => c.id)).toEqual(["roots", "childhood_youth", "work_love", "hardship_traditions", "legacy"]);
    expect(EDITION_PROFILES.standard.chapters).toHaveLength(8);
    expect(EDITION_PROFILES.full.chapters).toHaveLength(8);
    for (const e of EDITIONS) {
      expect(EDITION_PROFILES[e].chapters.flatMap((c) => c.blocks)).toEqual([...LIFE_BLOCKS]);
      expect(EDITION_PROFILES[e].chapters[0]!.blocks).toEqual([FREE_CHAPTER]);
      for (const c of EDITION_PROFILES[e].chapters) for (const l of LANG_KEYS) expect(c.title[l].trim(), `${e}/${c.id}/${l}`).not.toBe("");
      for (const l of LANG_KEYS) expect(EDITION_PROFILES[e].title[l].trim()).not.toBe("");
    }
    expect(EDITION_PROFILES.short.chapters.map((c) => c.title.ru)).toEqual(["Корни", "Детство и юность", "Работа и семья", "Что пережили и что храним", "Слова внукам"]);
  });

  it("глубина, уточнения, допы и новые главы — по решениям 18.12; без версии — null", () => {
    expect([EDITION_PROFILES.short.depth, EDITION_PROFILES.standard.depth, EDITION_PROFILES.full.depth]).toEqual(["must", "must+top", "all"]);
    expect([EDITION_PROFILES.short.followups, EDITION_PROFILES.standard.followups, EDITION_PROFILES.full.followups]).toEqual([1, 3, 3]);
    expect(EDITION_PROFILES.short.extras).toEqual(["tree", "nakaz"]);
    for (const x of ["family_words", "recipe", "decisions"] as const) expect(EDITION_PROFILES.standard.extras).toContain(x);
    expect(EDITION_PROFILES.full.newChapters).toEqual(["grandkids_ask", "family_voices"]);
    expect(EDITION_PROFILES.standard.newChapters).toEqual([]);
    for (const e of EDITIONS) expect(EDITION_PROFILES[e].audiobook).toBe(false);
    expect(LEGACY_FOLLOWUPS).toBe(MAX_FOLLOWUPS);
    expect(profileOf(null)).toBeNull();
    expect(profileOf(undefined)).toBeNull();
  });

  it("«~10 лучших дополнительных» Стандарта — пометка standardPick только у nice-пунктов вне «Корней»", () => {
    const picks = spineFor(["general", "koryo", "kz", "ua"]).filter((i) => i.standardPick);
    // #1489: список утвердил Данил 18.12 — ровно 12 пунктов (L4 и H2 сняты)
    expect(picks.map((p) => p.id).sort()).toEqual(["C3", "G2", "G4", "H3", "H4", "L3", "L6", "T3", "T4", "W4", "Y3", "Y5"]);
    for (const p of picks) {
      expect(p.block).not.toBe("roots");
    }
    // «Слова нашей семьи» и «Рецепт семьи» — в Стандарте
    expect(picks.map((p) => p.id)).toEqual(expect.arrayContaining(["T3", "T4"]));
  });

  it("версия из права на заказ: book.<версия>, upgrade.<от>.<до>; снятое возвратом и прежние book.digital.* — не версия", () => {
    expect(editionOf(null)).toBeNull();
    expect(editionOf({ entitlements: [] })).toBeNull();
    expect(editionOf({ entitlements: [{ sku: "book.digital.full" }, { sku: "book.print.standard" }] })).toBeNull();
    expect(editionOf({ entitlements: [{ sku: "book.short" }] })).toBe("short");
    expect(editionOf({ entitlements: [{ sku: "book.short" }, { sku: "upgrade.short.standard" }] })).toBe("standard");
    expect(editionOf({ entitlements: [{ sku: "book.short" }, { sku: "upgrade.short.standard" }, { sku: "upgrade.standard.full" }] })).toBe("full");
    expect(editionOf({ entitlements: [{ sku: "book.standard" }, { sku: "upgrade.standard.full", revoked_at: "2026-12-18T00:00:00Z" }] })).toBe("standard");
    expect(editionOf({ entitlements: [{ sku: "book.full", ends_at: "2020-01-01T00:00:00Z" }] })).toBeNull();
    expect(editionOfSku("upgrade.full.short")).toBeNull(); // понижения нет
    expect(canUpgrade(null, "short")).toBe(true);
    expect(canUpgrade("short", "full")).toBe(true);
    expect(canUpgrade("standard", "standard")).toBe(false);
    expect(canUpgrade("full", "standard")).toBe(false);
  });

  for (const lang of STORY_LANGS) {
    it(`${lang}: заметка об апгрейде — на языке рассказа, с названием главы и числом`, () => {
      const text = upgradeNotice([{ block: "childhood", count: 3 }], lang);
      expect(text).toContain("3");
      expect(text).toContain(EDITION_PROFILES.full.chapters.find((c) => c.id === "childhood")!.title[lang]);
      if (lang !== "ru") expect(text).not.toMatch(/В главе/);
    });
  }

  it("ru: число в заметке согласовано", () => {
    expect(upgradeNotice([{ block: "childhood", count: 1 }])).toBe("В главе «Детство» добавился 1 вопрос.");
    expect(upgradeNotice([{ block: "childhood", count: 3 }])).toBe("В главе «Детство» добавилось 3 вопроса.");
    expect(upgradeNotice([{ block: "youth", count: 5 }])).toBe("В главе «Юность и учёба» добавилось 5 вопросов.");
  });
});

// ── Банк версии ─────────────────────────────────────────────────────────────────────────────────

describe("В1a · банк версии × пакет × язык рассказа", () => {
  for (const pack of PACKS) {
    for (const lang of STORY_LANGS) {
      const spoken = lang === "ko" ? "koryo" : lang;
      it(`${pack} · ${lang}: «Корни» одинаковы; Короткая — только обязательные; Стандарт — + лучшие; Полная = как сейчас`, () => {
        const packs = packsOf(pack);
        const legacy = bankForPacks(packs, spoken as never, { bookAssembler: true });
        const items = spineFor(packs);
        const itemOf = (id: string) => items.find((i) => i.questions[0] === id || i.questions[0] === id.replace(PACK_SUFFIX, ""));
        const roots = legacy.inBlock("roots").map((q) => q.id);
        expect(bankForEdition(legacy, null, packs)).toBe(legacy);
        expect(bankForEdition(legacy, "full", packs)).toBe(legacy);
        for (const e of EDITIONS) expect(bankForEdition(legacy, e, packs).inBlock("roots").map((q) => q.id)).toEqual(roots);
        const short = bankForEdition(legacy, "short", packs);
        const standard = bankForEdition(legacy, "standard", packs);
        for (const q of legacy.all().filter((x) => x.block !== "roots")) {
          const item = itemOf(q.id);
          expect(Boolean(short.get(q.id)), `short ${q.id}`).toBe(item?.level === "must");
          expect(Boolean(standard.get(q.id)), `standard ${q.id}`).toBe(item?.level === "must" || Boolean(item?.standardPick));
        }
        // в каждой главе Короткой есть что спросить; порядок вопросов — как в банке
        for (const c of EDITION_PROFILES.short.chapters) expect(c.blocks.some((b) => short.inBlock(b).length > 0), c.id).toBe(true);
        expect(short.all().map((q) => q.id)).toEqual(legacy.all().filter((q) => short.get(q.id)).map((q) => q.id));
        expect(short.all().length).toBeLessThan(standard.all().length);
        expect(standard.all().length).toBeLessThan(legacy.all().length);
      });
    }
  }

  it("апгрейд добавляет ровно разницу банков, понижение — ничего", () => {
    const packs = packsOf("koryo");
    const legacy = bankForPacks(packs, "ru", { bookAssembler: true });
    const ids = (e: Edition) => new Set(bankForEdition(legacy, e, packs).all().map((q) => q.id));
    const added = addedByUpgrade("short", "standard", legacy.all(), packs).flatMap((a) => a.ids);
    expect(new Set(added)).toEqual(new Set([...ids("standard")].filter((x) => !ids("short").has(x))));
    expect(addedByUpgrade("full", "short", legacy.all(), packs)).toEqual([]);
    expect(addedByUpgrade(null, "full", legacy.all(), packs)).toEqual([]);
    expect(addedByUpgrade("short", "full", legacy.all(), packs).every((a) => a.block !== "roots")).toBe(true);
    expect(questionInEdition(EDITION_PROFILES.short, { id: "roots-05", block: "roots" }, packs)).toBe(true); // R8 — nice, но «Корни»
  });

  it("уточнения: Короткая — 1 вне «Корней», в «Корнях» и без версии — как сейчас", () => {
    const st = (edition?: Edition): Pick<SessionState, "edition"> => (edition ? { edition } : {});
    expect(maxFollowupsOf(st(), "childhood")).toBe(MAX_FOLLOWUPS);
    expect(maxFollowupsOf(st("short"), "roots")).toBe(MAX_FOLLOWUPS);
    expect(maxFollowupsOf(st("short"), "childhood")).toBe(1);
    expect(maxFollowupsOf(st("standard"), "childhood")).toBe(3);
    expect(maxFollowupsOf(st("full"), "legacy")).toBe(3);
    expect(chapterOf(EDITION_PROFILES.short, "traditions").id).toBe("hardship_traditions");
  });
});

// ── Интервью ────────────────────────────────────────────────────────────────────────────────────

type Override = { [S in AiStep]?: (input: AiInput<S>) => AiOutput<S> | Promise<AiOutput<S>> };

function world(o: { pack?: Pack; lang?: PhraseLang; edition?: () => { on: boolean; edition: Edition | null; refunded?: boolean }; override?: Override } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opt?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      const fn = o.override?.[step] as ((i: AiInput<S>) => AiOutput<S>) | undefined;
      return fn ? fn(input) : router.run(step, input, opt);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.packs.set("fam-1", packsOf(o.pack ?? "koryo"));
  const deps: InterviewDeps = {
    ai,
    repo,
    ...(o.lang ? { questionLang: async () => o.lang! } : {}),
    ...(o.edition ? { edition: async () => o.edition!() } : {}),
  };
  return { interview: createInterview(deps), repo };
}

const stateOf = (repo: MemoryInterviewRepo, id: string) => repo.sessions.get(id)!.state as SessionState;
const qid = (r: AnswerResult): string | null => (r.type === "nextQuestion" ? r.question.id : r.type === "blockDone" ? (r.nextQuestion?.id ?? null) : null);

/** Пройти интервью кнопкой «пропустить» до конца — какие вопросы прозвучали и что показывал прогресс. */
async function walk(w: ReturnType<typeof world>, limit = 80) {
  const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
  const asked = [s.question.id];
  const progress = [s.progress];
  for (let i = 0; i < limit; i++) {
    const r = await w.interview.skip(s.sessionId, "skip");
    progress.push(r.progress);
    if (r.type === "finished") break;
    const id = qid(r);
    if (id) asked.push(id);
  }
  return { asked, progress, sessionId: s.sessionId, start: s };
}

describe("В1a · интервью по версии на шести языках", () => {
  for (const lang of STORY_LANGS) {
    for (const edition of EDITIONS) {
      it(`${lang} · ${edition}: звучат ровно вопросы версии, «сколько глав» и «Глава N из M» — по профилю`, async () => {
        const w = world({ lang: lang as PhraseLang, edition: () => ({ on: true, edition }) });
        const { asked, progress } = await walk(w);
        const packs = packsOf("koryo");
        const expected = bankForEdition(bankForPacks(packs, "ru", { bookAssembler: true }), edition, packs);
        // без версии движок и так обходит часть вопросов при пропусках (бережные темы) — сверяем с ним же
        const legacy = new Set((await walk(world({ lang: lang as PhraseLang }))).asked);
        expect(new Set(asked)).toEqual(new Set(expected.all().map((q) => q.id).filter((id) => legacy.has(id))));
        if (edition === "full") expect(new Set(asked)).toEqual(legacy);
        const profile = EDITION_PROFILES[edition];
        for (const p of progress) expect(p.blocksTotal).toBe(profile.chapters.length);
        expect(progress[0]!.chapter).toEqual({ id: "roots", number: 1, total: profile.chapters.length });
        expect(progress.at(-1)!.blocksDone).toBe(profile.chapters.length);
        const numbers = progress.flatMap((p) => (p.chapter ? [p.chapter.number] : []));
        expect(Math.max(...numbers)).toBe(profile.chapters.length);
      });
    }
  }

  it("Короткая: в «Корнях» до 3 уточнений, дальше — до 1", async () => {
    const w = world({ edition: () => ({ on: true, edition: "short" }) });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    let r: AnswerResult = await w.interview.submitAnswer(s.sessionId, { text: "Да, было." });
    let n = 0;
    while (r.type === "followup") {
      n++;
      expect(r.progress.followups.max).toBe(3);
      r = await w.interview.submitAnswer(s.sessionId, { text: "Да, было." });
    }
    expect(n).toBe(3);
    // до первого вопроса «Детства и юности»
    let next = qid(r);
    for (let i = 0; i < 20 && next && w.interview && !/^childhood/.test(next); i++) next = qid(await w.interview.skip(s.sessionId, "skip"));
    expect(next).toMatch(/^childhood/);
    r = await w.interview.submitAnswer(s.sessionId, { text: "Да, было." });
    expect(r.type).toBe("followup");
    if (r.type === "followup") {
      expect(r.followupsLeft).toBe(0);
      expect(r.progress.followups.max).toBe(1);
    }
    r = await w.interview.submitAnswer(s.sessionId, { text: "Да, было." });
    expect(r.type).not.toBe("followup");
  });
});

describe("В1a · семья без версии — байт в байт как до В1", () => {
  /** Ход интервью: ответы и состояние сессии после каждого шага. */
  async function run(edition?: () => { on: boolean; edition: Edition | null }) {
    const w = world({ ...(edition ? { edition } : {}) });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    const out: unknown[] = [s];
    const states: SessionState[] = [structuredClone(stateOf(w.repo, s.sessionId))];
    const answers = ["Да, было.", "Родилась я в Уштобе в сорок первом году, в большой семье, отец работал бригадиром, мама вела дом.", "Не помню."];
    for (let i = 0; i < 14; i++) {
      const r = i % 4 === 3 ? await w.interview.skip(s.sessionId, "skip") : await w.interview.submitAnswer(s.sessionId, { text: answers[i % 3]! });
      out.push(r);
      states.push(structuredClone(stateOf(w.repo, s.sessionId)));
      if (r.type === "finished") break;
    }
    return { out: JSON.parse(JSON.stringify(out).replace(/"[0-9a-f-]{36}"/g, '"id"')), states: JSON.parse(JSON.stringify(states).replace(/"[0-9a-f-]{36}"/g, '"id"').replace(/"followup_at":"[^"]+"/g, '"followup_at":"t"')) };
  }

  it("без зависимости, флаг выключен, флаг включён без оплаты — одни и те же ответы движка", async () => {
    const base = await run();
    const off = await run(() => ({ on: false, edition: null }));
    const unpaid = await run(() => ({ on: true, edition: null }));
    expect(off.out).toEqual(base.out);
    expect(off.states).toEqual(base.states);
    expect(unpaid.out).toEqual(base.out);
    // состояние — то же, кроме пометки флага
    expect(unpaid.states.map((s: SessionState) => ({ ...s, book_editions: undefined }))).toEqual(base.states.map((s: SessionState) => ({ ...s, book_editions: undefined })));
    for (const r of base.out as AnswerResult[]) expect(r.progress).not.toHaveProperty("chapter");
  });

  it("Полная = как сейчас: те же вопросы и уточнения (меняется только «Глава N из M»)", async () => {
    const base = await run();
    const full = await run(() => ({ on: true, edition: "full" }));
    const strip = (x: unknown) => JSON.parse(JSON.stringify(x, (k, v) => (k === "chapter" ? undefined : v)));
    expect(strip(full.out)).toEqual(strip(base.out));
  });
});

describe("В1a · апгрейд посреди интервью", () => {
  it("short → standard → full: новые вопросы и в пройденных главах, записанное не теряется, заметка один раз", async () => {
    let edition: Edition = "short";
    const w = world({ edition: () => ({ on: true, edition }) });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    const story = "Мы жили большой семьёй, отец работал на заводе, мама шила, по вечерам все собирались за столом и пели песни.";
    // идём Короткой до «Работы и семьи», отвечая рассказом
    let r: AnswerResult | null = null;
    for (let i = 0; i < 60; i++) {
      const st = stateOf(w.repo, s.sessionId);
      if (st.current_question_id?.startsWith("work")) break;
      r = await w.interview.submitAnswer(s.sessionId, { text: story });
      while (r.type === "followup") r = await w.interview.submitAnswer(s.sessionId, { text: story });
    }
    const before = stateOf(w.repo, s.sessionId);
    expect(before.current_question_id).toMatch(/^work/);
    const answeredBefore = [...(before.answered_question_ids ?? [])];
    const storiesBefore = [...w.repo.stories.values()].map((x) => ({ id: x.id, q: x.question_id, t: x.transcript }));
    expect(answeredBefore.length).toBeGreaterThan(5);

    // апгрейд до Стандарта
    edition = "standard";
    r = await w.interview.submitAnswer(s.sessionId, { text: story });
    expect(r.upgrade?.edition).toBe("standard");
    const blocks = r.upgrade!.added.map((a) => a.block);
    expect(blocks).toEqual(expect.arrayContaining(["childhood", "youth"]));
    expect(blocks).not.toContain("roots");
    expect(r.upgrade!.message).toMatch(/В главе «Детство» добавил/);
    const after = stateOf(w.repo, s.sessionId);
    expect(after.edition).toBe("standard");
    // записанное не потерялось
    for (const id of answeredBefore) expect(after.answered_question_ids).toContain(id);
    for (const x of storiesBefore) expect([...w.repo.stories.values()].find((y) => y.id === x.id)?.transcript).toBe(x.t);
    expect(r.progress.blocksTotal).toBe(8);
    // заметка — один раз
    let r2: AnswerResult = r;
    while (r2.type === "followup") r2 = await w.interview.submitAnswer(s.sessionId, { text: story });
    const more = await w.interview.skip(s.sessionId, "skip");
    expect(more.upgrade).toBeUndefined();

    // проходим до конца: добавленные вопросы ранних глав прозвучали
    const asked: string[] = [];
    let cur: AnswerResult = more;
    for (let i = 0; i < 60 && cur.type !== "finished"; i++) {
      const id = qid(cur);
      if (id) asked.push(id);
      if (i === 3) edition = "full"; // и ещё апгрейд до Полной
      cur = await w.interview.skip(s.sessionId, "skip");
    }
    expect(cur.type).toBe("finished");
    const packs = packsOf("koryo");
    const legacy = bankForPacks(packs, "ru", { bookAssembler: true });
    const addedStd = addedByUpgrade("short", "standard", legacy.all(), packs).filter((a) => ["childhood", "youth"].includes(a.block)).flatMap((a) => a.ids);
    for (const id of addedStd) expect(asked.includes(id) || stateOf(w.repo, s.sessionId).answered_question_ids?.includes(id), id).toBe(true);
    const final = stateOf(w.repo, s.sessionId);
    expect(final.edition).toBe("full");
    // всё из полной версии закрыто, все прежние ответы на месте
    for (const q of legacy.all()) {
      const closed = [...(final.answered_question_ids ?? []), ...(final.skipped_question_ids ?? []), ...(final.covered_question_ids ?? [])];
      expect(closed, q.id).toContain(q.id);
    }
    for (const id of answeredBefore) expect(final.answered_question_ids).toContain(id);
  });

  it("версия не понижается: право на меньшую версию после большей — сессия остаётся на большей", async () => {
    let edition: Edition = "standard";
    const w = world({ edition: () => ({ on: true, edition }) });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    expect(stateOf(w.repo, s.sessionId).edition).toBe("standard");
    edition = "short";
    await w.interview.skip(s.sessionId, "skip");
    expect(stateOf(w.repo, s.sessionId).edition).toBe("standard");
  });

  it("Х3 #1534: возврат доплаты посреди сессии — со следующего вопроса прежняя версия (5 глав, вопросы младшей)", async () => {
    let ed: { on: boolean; edition: Edition | null; refunded?: boolean } = { on: true, edition: "standard" };
    const w = world({ edition: () => ed });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    expect(s.progress.blocksTotal).toBe(8);
    ed = { on: true, edition: "short", refunded: true }; // доплату short → standard вернули
    const r = await w.interview.skip(s.sessionId, "skip");
    expect(stateOf(w.repo, s.sessionId).edition).toBe("short");
    expect(r.progress.blocksTotal).toBe(5);
    expect(r.progress.chapter?.total).toBe(5);
    // дальше звучат только вопросы Короткой
    const shortBank = new Set(bankForEdition(bankForPacks(packsOf("koryo"), "ru", { bookAssembler: true }), "short", packsOf("koryo")).all().map((q) => q.id));
    let last: AnswerResult = r;
    for (let i = 0; i < 6; i++) {
      const id = qid(last);
      if (!id) break;
      expect(shortBank.has(id), id).toBe(true);
      last = await w.interview.skip(s.sessionId, "skip");
    }
    // снова купили доплату — версия растёт, как обычный апгрейд
    ed = { on: true, edition: "standard" };
    await w.interview.skip(s.sessionId, "skip");
    expect(stateOf(w.repo, s.sessionId).edition).toBe("standard");
  });

  it("Х3 #1537: версия — на книгу (семью): оба рассказчика книги записываются по её версии", async () => {
    const w = world({ edition: () => ({ on: true, edition: "short" }) });
    w.repo.addFamily("fam-1", "tok-1", ["st-1", "st-2"]);
    const a = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    const b = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-2" });
    for (const s of [a, b]) {
      expect(stateOf(w.repo, s.sessionId).edition).toBe("short");
      expect(s.progress.blocksTotal).toBe(5);
    }
  });

  it("флаг выключили — сессия возвращается к поведению без версии (откат)", async () => {
    let on = true;
    const w = world({ edition: () => ({ on, edition: on ? "short" : null }) });
    const s = await w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
    expect(s.progress.blocksTotal).toBe(5);
    on = false;
    const r = await w.interview.skip(s.sessionId, "skip");
    expect(r.progress.blocksTotal).toBe(8);
    expect(r.progress).not.toHaveProperty("chapter");
    const st = stateOf(w.repo, s.sessionId);
    expect(st.edition).toBeUndefined();
    expect(st.book_editions).toBeUndefined();
  });
});

// ── #1476 ───────────────────────────────────────────────────────────────────────────────────────

const STORY: Record<StoryLang, string> = {
  ru: "Отец работал на заводе всю жизнь, мама шила платья соседкам, а мы с братом бегали на речку ловить рыбу и возвращались только к ужину, когда уже темнело и звали домой. Следующий вопрос, пожалуйста.",
  kk: "Әкем өмір бойы зауытта жұмыс істеді, анам көршілерге көйлек тікті, ал біз інім екеуміз өзенге балық аулауға жүгіретінбіз және тек кешкі асқа қарай, қараңғы түскенде үйге оралатынбыз, анам бізді үйге шақыратын. Келесі сұрақ, өтінемін.",
  ko: "아버지는 평생 공장에서 일하셨고 어머니는 이웃들의 옷을 지으셨다. 우리 형제는 강가로 달려가 물고기를 잡았고 날이 어두워질 때가 되어서야 저녁을 먹으러 집으로 돌아왔다. 어머니는 늘 문 앞에서 우리를 부르셨고 우리는 그 목소리를 들으면 바로 뛰어갔다. 그때가 참 좋았다. 다음 질문이요.",
  en: "My father worked at the plant all his life, my mother sewed dresses for the neighbours, and my brother and I ran down to the river to catch fish and came home only for supper, when it was getting dark and mother called us from the porch. Next question, please.",
  uk: "Батько все життя працював на заводі, мама шила сукні сусідкам, а ми з братом бігали на річку ловити рибу і поверталися тільки до вечері, коли вже темніло і мама кликала нас додому. Наступне питання, будь ласка.",
  tr: "Babam bütün hayatı boyunca fabrikada çalıştı, annem komşulara elbise dikerdi, kardeşimle ben de balık tutmaya nehre koşardık ve ancak hava kararınca, annem kapıdan bizi çağırınca akşam yemeğine eve dönerdik. Sonraki soru, lütfen.",
};

describe("#1476 · длинный рассказ с «Следующий вопрос, пожалуйста» в конце — без уточнения", () => {
  for (const lang of STORY_LANGS) {
    it(`${lang}: рассказ — не отказ, но просьба в конце распознана`, () => {
      expect(asksNextQuestion(STORY[lang])).toBe(false);
      expect(endsWithNextQuestion(STORY[lang])).toBe(true);
      // внутри рассказа и в коротком ответе — нет
      expect(endsWithNextQuestion(STORY[lang].replace(/\s*[^.]*\.$/u, "."))).toBe(false);
    });
  }
  it("короткая просьба — это отказ, а не «конец рассказа»", () => {
    expect(endsWithNextQuestion("Следующий вопрос, пожалуйста.")).toBe(false);
    expect(endsWithNextQuestion("Учитель задал следующий вопрос, а я долго молчала. " + STORY.ru.replace(/ Следующий.*$/u, ""))).toBe(false);
  });

  /** Модель просит уточнение — проверяем, что движок его не задаёт. */
  const wantsMore: Override = {
    completeness: () => ({ covered: ["кто"], missing: ["когда"], followup: "А в каком году это было?", done: false, offTopicBlock: null }),
  };
  for (const lang of STORY_LANGS) {
    // В3a (решение Данила 18.12, вечер): исправление бага — у всех семей, и без флага book_editions
    it(`${lang}: история принята, сразу следующий вопрос — с флагом book_editions и без него`, async () => {
      const on = world({ override: wantsMore, edition: () => ({ on: true, edition: null }) });
      const s1 = await on.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      const r1 = await on.interview.submitAnswer(s1.sessionId, { text: STORY[lang] });
      expect(r1.type).not.toBe("followup");
      expect(stateOf(on.repo, s1.sessionId).answered_question_ids).toContain(s1.question.id);

      const off = world({ override: wantsMore });
      const s2 = await off.interview.startSession({ familyId: "fam-1", storytellerId: "st-1" });
      const r2 = await off.interview.submitAnswer(s2.sessionId, { text: STORY[lang] });
      expect(r2.type).not.toBe("followup");
      expect(stateOf(off.repo, s2.sessionId).answered_question_ids).toContain(s2.question.id);
    });
  }
});

// не дать главе остаться без раздела
it("каждый раздел карты жизни — в главе любой версии", () => {
  for (const e of EDITIONS) for (const b of LIFE_BLOCKS as readonly LifeBlock[]) expect(chapterOf(EDITION_PROFILES[e], b).blocks).toContain(b);
});
