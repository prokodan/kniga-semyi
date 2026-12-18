// В1b (#1493, флаг book_editions): сборщик и книга по версии. Матрица: версия (Короткая / Стандарт / Полная / без версии) ×
// язык рассказа (6; ТР4 — + tr). Настоящий сборщик глав (lib/book/assemble/job.ts) на базе-заглушке в памяти, ИИ — по сценарию:
//   • глав в книге 5 / 8 / 8 (без версии — 8); каждый рассказ — ровно в одной главе, год, место и имя отца — во входе сборки;
//   • семья без версии и Стандарт / Полная — источник главы и его хэш те же байт в байт (пересборки и платных вызовов нет);
//   • апгрейд Короткая → Стандарт: пересобираются только разделённые главы, «Корни» и «Слова внукам» — ни одного вызова ИИ;
//     ручные правки семьи объединённой главы уходят в главы своих разделов;
//   • уровень книги и PDF: допы по версии, названия объединённых глав — на языке книги.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.stubEnv("FLAGS_ON", "none");
const holder = vi.hoisted(() => ({ edition: null as null | "short" | "standard" | "full", settings: new Map<string, string>() }));
vi.mock("@/lib/db/staff", async (orig) => ({
  ...(await orig<typeof import("@/lib/db/staff")>()),
  platformStore: () => ({
    getSetting: async (k: string) => holder.settings.get(k) ?? null,
    setSetting: async (k: string, v: string) => void holder.settings.set(k, v),
    setRegionDefault: async () => undefined,
  }),
}));
// версия семьи — из теста (настоящая читает флаг book_editions и оплаченные товары; её сторожат свои тесты)
vi.mock("@/lib/book/assemble/edition-db", async (orig) => {
  const { EDITION_PROFILES } = await import("@/content/editions");
  return {
    ...(await orig<typeof import("@/lib/book/assemble/edition-db")>()),
    familyEdition: async () => holder.edition,
    familyProfile: async () => (holder.edition ? EDITION_PROFILES[holder.edition] : null),
  };
});

import type { SupabaseClient } from "@supabase/supabase-js";
import { EDITION_PROFILES, EDITIONS, type Edition } from "@/content/editions";
import type { AiRouter } from "@/lib/ai/router";
import {
  bookGroups,
  chapterCount,
  editionLevel,
  editionRows,
  extrasOf,
  foldBlock,
  mergedTitle,
  mergedTitles,
  paragraphBlocks,
  profileFor,
  readStoredEdition,
  rowFitsGroup,
  splitManual,
  staleHeads,
} from "@/lib/book/assemble/edition";
import { loadChapterSource, runChapterUnit, type ChapterKey } from "@/lib/book/assemble/job";
import { applyManual, needsCheck, originWithManual, paraHash, readManual, type ManualEdit } from "@/lib/book/assemble/manual";
import { assembleInput, sourceHash } from "@/lib/book/assemble/source";
import { readyChapters } from "@/lib/book/chapters";
import { composeBook } from "@/lib/book/pdf/model";
import { DEMO_BOOK as DEMO } from "@/lib/book/pdf/demo";
import { LIFE_BLOCKS, type BookChapter, type BookLang, type LifeBlock } from "@/lib/types";
import { SAMPLES, STORY_LANGS, spokenOf, type StoryLang } from "./dims";

beforeEach(() => {
  holder.edition = null;
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

const FAM = "e1b0c47f-e5af-40de-97ca-1fa3db27ccb2";
const ST = "7a2194db-a5f5-4d2e-b3fa-09d14f903b71";
type Row = Record<string, unknown>;
const EDITIONS_OR_LEGACY: readonly (Edition | null)[] = [null, ...EDITIONS];
const editionLabel = (e: Edition | null) => e ?? "без версии";

/** Заглушка Supabase: таблицы в памяти; те вызовы, что делает область book (lib/db/book/supabase.ts). */
function fakeDb(tables: Record<string, Row[]>) {
  let n = 0;
  let clock = Date.parse("2026-12-18T10:00:00Z");
  const from = (table: string) => {
    const all = (tables[table] ??= []);
    const filters: ((r: Row) => boolean)[] = [];
    let op: "select" | "delete" | "update" = "select";
    let patch: Row = {};
    const pick = () => all.filter((r) => filters.every((f) => f(r)));
    const exec = () => {
      const rows = pick();
      if (op === "delete") for (const r of rows) all.splice(all.indexOf(r), 1);
      if (op === "update") for (const r of rows) Object.assign(r, patch, { updated_at: new Date((clock += 1000)).toISOString() });
      return { data: op === "update" ? rows.map((r) => ({ id: r.id })) : op === "select" ? rows.map((r) => ({ ...r })) : null, error: null };
    };
    const q = {
      select: () => q,
      eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), q),
      is: (k: string, v: unknown) => (filters.push((r) => (r[k] ?? null) === v), q),
      in: (k: string, v: unknown[]) => (filters.push((r) => v.includes(r[k])), q),
      gt: (k: string, v: string) => (filters.push((r) => String(r[k] ?? "") > v), q),
      not: (k: string, _op: string, v: unknown) => (filters.push((r) => (r[k] ?? null) !== v), q),
      order: () => q,
      limit: () => q,
      delete: () => ((op = "delete"), q),
      update: (p: Row) => ((op = "update"), (patch = p), q),
      maybeSingle: async () => ({ data: pick()[0] ? { ...pick()[0] } : null, error: null }),
      upsert: async (row: Row, o: { onConflict: string }) => {
        const required = table === "book_chapters" ? ["family_id", "storyteller_id", "block", "source_hash"] : [];
        const missing = required.find((k) => row[k] === undefined || row[k] === null);
        if (missing) return { error: { message: `null value in column "${missing}"` } };
        const keys = o.onConflict.split(",");
        const found = all.find((r) => keys.every((k) => r[k] === row[k]));
        const at = new Date((clock += 1000)).toISOString();
        if (found) Object.assign(found, row, { updated_at: at });
        else all.push({ id: `row-${(n += 1)}`, captions: [], checks: [], gaps: [], scores: {}, story_order: [], attempts: 0, status: "assembling", manual: [], created_at: at, updated_at: at, ...row });
        return { error: null };
      },
      then: (ok: (v: { data: Row[] | null; error: null }) => unknown) => Promise.resolve(exec()).then(ok),
    };
    return q;
  };
  return { db: { from } as unknown as SupabaseClient, tables };
}

/** Рассказ раздела на языке lang: у русского — text_ru, у остальных — строка оригинала story_texts (как пишет конвейер Л4e). */
function storyOf(lang: StoryLang, block: LifeBlock, i: number, extra = ""): { story: Row; text: Row | null } {
  const id = `s-${block}`;
  // свой текст (русские рассказы подлиннее): у «Корней» — образец и продолжение, у остальных — только свой (один и тот же
  // образец в каждом рассказе — дословный повтор между историями, сборщик его убирает)
  const t = !extra ? SAMPLES[lang].text : block === "roots" ? `${SAMPLES[lang].text} ${extra}` : extra;
  const story: Row = {
    id,
    family_id: FAM,
    storyteller_id: ST,
    parent_story_id: null,
    block,
    question_id: `${block}-01`,
    status: "ready",
    transcript: t,
    text_ru: lang === "ru" ? t : null,
    title: lang === "ru" ? `Рассказ ${i + 1}` : null,
    quote: "",
    facts: [],
    followups: [],
    created_at: `2026-12-1${Math.floor(i / 6)}T10:0${i % 6}:00Z`,
    updated_at: "2026-12-17T11:00:00Z",
  };
  const text = lang === "ru" ? null : { story_id: id, lang, title: `#${i + 1}`, text: t, quote: "", origin: "ai", status: "ready", is_original: true };
  return { story, text };
}

/** Семья с рассказом в каждом из восьми разделов карты жизни (рассказчик — на языке lang). */
function family(lang: StoryLang, extra: Partial<Record<LifeBlock, string>> = {}) {
  const made = LIFE_BLOCKS.map((b, i) => storyOf(lang, b, i, extra[b]));
  return fakeDb({
    families: [{ id: FAM, source: "family", labs: [], book_langs: [lang], culture_packs: ["general"] }],
    storytellers: [{ id: ST, family_id: FAM, name: "Рассказчица", gender: "f", spoken_langs: spokenOf(lang) }],
    stories: made.map((m) => m.story),
    story_texts: made.flatMap((m) => (m.text ? [m.text] : [])),
    family_entities: [],
    book_chapters: [],
  });
}

const key = (block: LifeBlock): ChapterKey => ({ familyId: FAM, storytellerId: ST, block });

// ── профиль → главы ──────────────────────────────────────────────────────────────────────────────

describe("В1b · главы книги по версии", () => {
  it("Короткая — 5 глав, Стандарт и Полная — 8, без версии — 8; каждый раздел — ровно в одной главе", () => {
    expect([chapterCount(profileFor("short")), chapterCount(profileFor("standard")), chapterCount(profileFor("full")), chapterCount(null)]).toEqual([5, 8, 8, 8]);
    for (const e of EDITIONS_OR_LEGACY) expect(bookGroups(profileFor(e)).flatMap((g) => g.blocks), editionLabel(e)).toEqual([...LIFE_BLOCKS]);
    expect(bookGroups(profileFor("short")).map((g) => g.blocks)).toEqual([["roots"], ["childhood", "youth"], ["work", "love"], ["hardship", "traditions"], ["legacy"]]);
    expect(mergedTitles(profileFor("standard"))).toEqual({});
    expect(mergedTitles(null)).toEqual({});
    expect(Object.keys(mergedTitles(profileFor("short")))).toEqual(["childhood", "work", "hardship"]);
  });

  it.each(STORY_LANGS)("%s: название объединённой главы — на языке книги, у глав одного раздела — названия раздела (null)", (lang) => {
    const short = profileFor("short");
    const l = lang as BookLang;
    expect(mergedTitle(short, "childhood", l)).toBe(EDITION_PROFILES.short.chapters[1]!.title[l]);
    expect(mergedTitle(short, "youth", l)).toBeNull();
    expect(mergedTitle(short, "roots", l)).toBeNull();
    expect(mergedTitle(profileFor("standard"), "childhood", l)).toBeNull();
  });

  it("рассказ раздела, вошедшего в главу другого раздела, печатается в главе «головы»; без версии — как есть", () => {
    const s = { id: "x", block: "youth" as LifeBlock };
    expect(foldBlock(profileFor("short"), s).block).toBe("childhood");
    expect(foldBlock(profileFor("standard"), s)).toBe(s);
    expect(foldBlock(null, s)).toBe(s);
  });
});

// ── источник главы: состав, факты, байт в байт ─────────────────────────────────────────────────

describe("В1b · источник главы по версии на шести языках", () => {
  for (const lang of STORY_LANGS) {
    it(`${lang}: Короткая / Стандарт / Полная — 5 / 8 / 8 глав, каждый рассказ ровно в одной, год / место / отец — во входе сборки`, async () => {
      const { db } = family(lang);
      const sample = SAMPLES[lang];
      for (const e of EDITIONS) {
        holder.edition = e;
        const groups = bookGroups(profileFor(e));
        const seen: string[] = [];
        let chapters = 0;
        for (const g of groups) {
          const loaded = await loadChapterSource(db, key(g.head));
          expect(loaded, `${e}/${g.head}`).not.toBeNull();
          const src = loaded!.src;
          expect(src.block).toBe(g.head);
          expect(src.stories.length, `${e}/${g.head}: рассказы главы`).toBe(g.blocks.length);
          seen.push(...src.stories.map((s) => s.id));
          chapters += 1;
          const input = JSON.stringify(assembleInput(src));
          for (const fact of [sample.year, sample.place, sample.father]) expect(input, `${e}/${g.head}: ${fact}`).toContain(fact);
          // глава из нескольких разделов: её разделы и название главы — во входе; хронология по рассказам всех разделов
          if (g.blocks.length > 1) {
            expect(src.blocks).toEqual(g.blocks);
            expect(src.title).toBe(g.title!.ru);
          } else {
            expect(src.blocks).toBeUndefined();
            expect(src.title).toBeUndefined();
          }
        }
        expect(chapters).toBe(e === "short" ? 5 : 8);
        // 0 потерь: каждый из восьми рассказов — ровно в одной главе
        expect([...seen].sort(), e).toEqual(LIFE_BLOCKS.map((b) => `s-${b}`).sort());
        // раздел, вошедший в главу другого раздела, своей главы не собирает
        if (e === "short") for (const b of ["youth", "love", "traditions"] as const) expect((await loadChapterSource(db, key(b)))!.group.head).not.toBe(b);
      }
    });

    it(`${lang}: семья без версии и Стандарт / Полная — источник и хэш каждой главы те же байт в байт`, async () => {
      const { db } = family(lang);
      const hashes = new Map<Edition | null, string[]>();
      for (const e of EDITIONS_OR_LEGACY) {
        holder.edition = e;
        const out: string[] = [];
        for (const b of LIFE_BLOCKS) {
          const src = (await loadChapterSource(db, key(b)))!.src;
          out.push(`${sourceHash(src)}|${JSON.stringify(assembleInput(src))}`);
        }
        hashes.set(e, out);
      }
      expect(hashes.get("standard")).toEqual(hashes.get(null));
      expect(hashes.get("full")).toEqual(hashes.get(null));
      // Короткая: главы одного раздела («Корни», «Слова внукам») — те же; объединённые — другие
      const short = hashes.get("short")!;
      const legacy = hashes.get(null)!;
      expect(short[LIFE_BLOCKS.indexOf("roots")]).toBe(legacy[LIFE_BLOCKS.indexOf("roots")]);
      expect(short[LIFE_BLOCKS.indexOf("legacy")]).toBe(legacy[LIFE_BLOCKS.indexOf("legacy")]);
      expect(short[LIFE_BLOCKS.indexOf("childhood")]).not.toBe(legacy[LIFE_BLOCKS.indexOf("childhood")]);
    });
  }
});

// ── сборка и апгрейд на настоящем сборщике ───────────────────────────────────────────────────────

type Call = { step: string; blocks: string[]; link?: true };

/** Русские рассказы подлиннее (у образца три фразы — «мало для главы», такая глава идёт рассказами без сборки). */
const LONGER: Record<LifeBlock, string> = {
  roots: "Дед пришёл в эти края пешком с котомкой за плечами. Бабушка пекла хлеб в печке прямо во дворе. По вечерам все соседи сидели у арыка и пели песни. Дом наш стоял на самом краю села.",
  childhood: "В школу я пошла в восемь лет, в соседнее село. Учительница всегда хвалила мой ровный почерк. Летом мы с братом пасли гусей у реки до самого вечера. Зимой катались с горки на старом корыте.",
  youth: "В шестнадцать лет я уехала учиться в большой город. Жила в общежитии с тремя подругами из разных мест. По субботам мы ходили на танцы в городской парк. Денег хватало только на хлеб и кино.",
  work: "На ткацкой фабрике я проработала ровно тридцать лет. Начинала простой ученицей, а потом стала мастером смены. Наш цех получал переходящий вымпел почти каждый год. Девчата из цеха до сих пор мне звонят.",
  love: "Мужа я встретила на свадьбе своей лучшей подруги. Он долго стеснялся, а потом пригласил меня на вальс. Через год мы тихо поженились в начале осени. Свадьбу играли во дворе у его родителей.",
  hardship: "Зима шестьдесят девятого года была очень холодной и долгой. Угля совсем не хватало, и мы топили печь кизяком. Соседи делились с нами всем, что у них было. Тогда я поняла, как важно держаться вместе.",
  traditions: "На Новый год мы всегда лепили пельмени всей большой семьёй. Бабушка терпеливо учила меня делать настоящее кимчи. На каждый праздник собиралась вся наша многочисленная родня. Старшим всегда наливали первыми и слушали их тосты.",
  legacy: "Внукам я хочу сказать сейчас самое главное. Держитесь друг за друга в любую погоду. Помните, откуда вы родом и кто были ваши деды. Учитесь всю жизнь и не бойтесь трудной работы.",
};

/** ИИ по сценарию: сборщик — абзац на рассказ, судьи — без замечаний, литературная запись — тот же текст. */
function scriptedAi(calls: Call[]) {
  // во входе ИИ рассказы под короткими номерами (s1, s2…) — раздел узнаём по тексту рассказа
  const blockOf = (text: string) => LIFE_BLOCKS.find((b) => text.includes(LONGER[b].slice(0, 40))) ?? "?";
  const run = async (step: string, input: Record<string, unknown>) => {
    const texts = ((input.stories as { text?: string }[] | undefined) ?? []).map((s) => s.text ?? "");
    calls.push({ step, blocks: [...new Set(texts.map(blockOf))], ...(input.link ? { link: true as const } : {}) });
    if (step === "assemble" && input.link) return { parts: [{ stories: [], text: "", ladder: false }], epigraph: "", subtitle: "" };
    if (step === "assemble") {
      const stories = input.stories as { id: string; text: string; title: string }[];
      return { parts: stories.map((s) => ({ stories: [s.id], text: s.text, ladder: false })), epigraph: "", subtitle: "" };
    }
    if ((step === "judge" || step === "judge_pairwise") && input.polish) return { scores: [], polish: { issues: [], restored: [], comment: "сверено" } };
    if (step === "judge_pairwise") return { scores: [], pairwise: { winner: "tie", axes: { coherence: "tie", order: "tie", voice: "tie", repeats: "tie" }, reason: "ровно" } };
    if (step === "polish") return { text: String(input.text) };
    if (step === "judge") {
      const id = (input.coherence as { chapters: { id: string }[] }).chapters[0]!.id;
      return { scores: [], coherence: [{ id, seams: 4, flow: 4, order: 4, consistency: 4, repeats: 4, comment: "ровно" }] };
    }
    if (step === "back_translate") return { chapters: (input.chapters as { id: string; text_ru: string }[]).map((c) => ({ id: c.id, back_ru: c.text_ru, meaning: 5, flags: [] })) };
    if (step === "translate") return { text_ko: String(input.text_ru), title_ko: "", quote_ko: "", names: [] };
    if (step === "align") return { text: "", words: [] };
    throw new Error(`не ждали шага ${step}`);
  };
  return { run, runWithMeta: async (step: string, input: Record<string, unknown>) => ({ output: await run(step, input), model: `mock-${step}`, provider: "mock", cached: false }) } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
}

/** Все шаги главы подряд (как цепочка /api/cron/assemble) и главы, которые шаг разбудил. */
async function drive(db: SupabaseClient, ai: Pick<AiRouter, "run" | "runWithMeta">, block: LifeBlock) {
  const woken = new Set<LifeBlock>();
  for (let i = 0; i < 20; i++) {
    const res = await runChapterUnit(db, ai as never, key(block));
    for (const w of res.wake ?? []) woken.add(w.block);
    if (!res.more) return { last: `${res.unit}:${res.status}`, woken: [...woken] };
  }
  throw new Error(`глава ${block} не дошла до конца`);
}

describe("В1b · сборка Короткой и апгрейд до Стандарта (русский рассказ, книга ru)", () => {
  it("Короткая: 5 глав готовы; апгрейд — пересобраны только разделённые главы, «Корни» и «Слова внукам» без вызовов ИИ", async () => {
    const { db, tables } = family("ru", LONGER);
    const calls: Call[] = [];
    const ai = scriptedAi(calls);
    holder.edition = "short";
    for (const g of bookGroups(profileFor("short"))) expect((await drive(db, ai, g.head)).last, g.head).toMatch(/^—:/);
    // раздел, вошедший в главу другого раздела, будит «голову»
    expect(await runChapterUnit(db, ai as never, key("youth"))).toMatchObject({ unit: "—", more: false, wake: [key("childhood")] });

    const rows = tables.book_chapters as unknown as BookChapter[];
    expect(new Set(rows.map((r) => r.block))).toEqual(new Set(["roots", "childhood", "work", "hardship", "legacy"]));
    for (const r of rows) expect(r.status, r.block).toBe("ready");
    const shown = readyChapters(editionRows(rows, profileFor("short")), ST);
    expect(shown.size).toBe(5);
    // глава из двух разделов: оба рассказа, отметка состава (разделы и раздел каждого абзаца)
    const child = rows.find((r) => r.block === "childhood")!;
    expect(child.story_order).toEqual(["s-childhood", "s-youth"]);
    expect(readStoredEdition(child.scores)).toEqual({ blocks: ["childhood", "youth"], paras: paragraphBlocks(child.text!.split(/\n{2,}/).map((_, i) => ({ stories: [i === 0 ? "s-childhood" : "s-youth"] })), new Map([["s-childhood", "childhood"], ["s-youth", "youth"]]), "childhood") });
    expect(child.text).toContain(LONGER.childhood);
    expect(child.text).toContain(LONGER.youth);
    expect(rows.find((r) => r.block === "roots")!.text).toContain(SAMPLES.ru.year);
    expect(rowFitsGroup(child.scores, { blocks: ["childhood", "youth"] })).toBe(true);
    expect(staleHeads(rows, profileFor("short"))).toEqual([]);
    // все проверки фактов прошли теми же шагами: судья фактов литературной записи звался у каждой главы
    expect(calls.filter((c) => c.step === "assemble" && !c.link).map((c) => c.blocks)).toEqual([["roots"], ["childhood", "youth"], ["work", "love"], ["hardship", "traditions"], ["legacy"]]);

    // семья поправила абзац «Юности» в объединённой главе (Л2b-1)
    const edit: ManualEdit = { paragraph: 1, text: "Правка семьи про юность.", origin: "h", at: "2026-12-18T12:00:00Z" };
    Object.assign(tables.book_chapters!.find((r) => r.block === "childhood")!, { manual: [edit] });

    // апгрейд: оплачен Стандарт
    holder.edition = "standard";
    const stale = staleHeads(rows, profileFor("standard"));
    expect(stale).toEqual(["childhood", "work", "hardship"]);
    // до пересборки книга не показывает главы, собранные другим составом: их рассказы печатаются рассказами, ничего не теряется
    expect([...readyChapters(editionRows(rows, profileFor("standard")), ST).keys()].sort()).toEqual(["legacy", "roots"]);

    calls.length = 0;
    // «Корни» и «Слова внукам» не меняются — ни одного вызова ИИ
    for (const b of ["roots", "legacy"] as const) expect((await drive(db, ai, b)).last, b).toMatch(/^—:/);
    expect(calls).toEqual([]);
    // разделённые главы: «голова» пересобирается и будит вышедшие разделы
    const woken: LifeBlock[] = [];
    for (const b of stale) woken.push(...(await drive(db, ai, b)).woken);
    expect(woken.sort()).toEqual(["love", "traditions", "youth"]);
    for (const b of woken) await drive(db, ai, b);
    // проход по всем главам (как таймер): у глав, перед которыми теперь другая глава, — новая связка, и только она
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    const content = calls.filter((c) => !c.link);
    expect(content.filter((c) => c.step === "assemble").map((c) => c.blocks.join("+")).sort()).toEqual(["childhood", "hardship", "love", "traditions", "work", "youth"]);
    // по «Корням» и «Словам внукам» — ни одного вызова на текст главы
    expect(content.some((c) => c.blocks.includes("roots") || c.blocks.includes("legacy"))).toBe(false);

    const after = tables.book_chapters as unknown as BookChapter[];
    for (const r of after) expect(r.status, `${r.block}/${r.lang}`).toBe("ready");
    expect(staleHeads(after, profileFor("standard"))).toEqual([]);
    const book = readyChapters(editionRows(after, profileFor("standard")), ST);
    expect([...book.keys()].sort()).toEqual([...LIFE_BLOCKS].sort());
    for (const b of LIFE_BLOCKS) expect(after.find((r) => r.block === b)!.story_order, b).toEqual([`s-${b}`]);
    // правка семьи про «Юность» — в главе «Юность», первым (единственным) абзацем своего раздела; у «Детства» её нет
    expect(readManual(tables.book_chapters!.find((r) => r.block === "youth")!.manual)).toEqual([{ ...edit, paragraph: 0 }]);
    expect(readManual(tables.book_chapters!.find((r) => r.block === "childhood")!.manual)).toEqual([]);

    // повторный проход ничего не стоит
    calls.length = 0;
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    expect(calls).toEqual([]);
  });

  it("Стандарт → Полная: состав глав тот же — ни одной пересборки", async () => {
    const { db, tables } = family("ru", LONGER);
    const calls: Call[] = [];
    const ai = scriptedAi(calls);
    holder.edition = "standard";
    for (const b of LIFE_BLOCKS) expect((await drive(db, ai, b)).last, b).toMatch(/^—:/);
    for (const r of tables.book_chapters!) expect(r.status, String(r.block)).toBe("ready");
    expect(calls.filter((c) => c.step === "assemble" && !c.link)).toHaveLength(8);
    holder.edition = "full";
    expect(staleHeads(tables.book_chapters as unknown as BookChapter[], profileFor("full"))).toEqual([]);
    calls.length = 0;
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    expect(calls).toEqual([]);
  });
});

// ── В3b (#1496): правки семьи в переводах при пересборке и апгрейде ──────────────────────────────

/** Сценарный ИИ с переводом на корейский: перевод — абзац в абзац (номер абзаца и хангыль), остальное — как scriptedAi. */
function withKoTranslate(calls: Call[]) {
  const base = scriptedAi(calls);
  const ko = (t: string) =>
    t
      .split(/\n{2,}/)
      .map((p) => `번역된 문단입니다 ${(p.match(/\d+/g) ?? []).join(" ")}`.trim())
      .join("\n\n");
  const run = async (step: string, input: Record<string, unknown>) => {
    if (step === "translate") {
      calls.push({ step, blocks: [] });
      return { text_ko: ko(String(input.text_ru)), title_ko: "", quote_ko: "", names: [] };
    }
    return base.run(step as never, input as never);
  };
  return { run, runWithMeta: async (step: string, input: Record<string, unknown>) => ({ output: await run(step, input), model: `mock-${step}`, provider: "mock", cached: false }) } as unknown as Pick<AiRouter, "run" | "runWithMeta">;
}

describe("В3b · правки семьи в переводах не теряются при пересборке главы (#1496)", () => {
  const koRow = (tables: Record<string, Row[]>, block: LifeBlock) => tables.book_chapters!.find((r) => r.block === block && r.lang === "ko");
  const koEdit = (paragraph: number, text: string): ManualEdit => ({ paragraph, text, origin: "h-old", at: "2026-12-18T12:00:00Z" });

  it("пересборка главы (рассказ изменился): строка перевода с правкой остаётся, перевод пишется заново, правка — с флажком «проверьте»", async () => {
    const { db, tables } = family("ru", LONGER);
    tables.families![0]!.book_langs = ["ru", "ko"];
    const calls: Call[] = [];
    const ai = withKoTranslate(calls);
    holder.edition = "standard";
    await drive(db, ai, "work");
    const before = koRow(tables, "work");
    expect(before?.status).toBe("ready");
    // семья поправила корейский абзац (Л2b-1): правка помнит абзац оригинала
    const main = tables.book_chapters!.find((r) => r.block === "work" && r.lang === "ru") as unknown as BookChapter;
    const origin = originWithManual(main, []);
    const edit: ManualEdit = { paragraph: 0, text: "가족이 고친 문단.", origin: paraHash(origin[0]!), at: "2026-12-18T12:00:00Z" };
    before!.manual = [edit];
    // рассказ раздела изменился — глава пересобирается, прежний перевод больше не годится
    const story = tables.stories!.find((s) => s.block === "work")!;
    story.text_ru = `${LONGER.work} Потом я ещё десять лет учила молодых мастеров.`;
    story.transcript = story.text_ru;
    story.updated_at = "2026-12-18T13:00:00Z";
    await runChapterUnit(db, ai as never, key("work"));
    // сразу после пересборки: текст перевода снят, правка на месте, строку не показывают
    const kept = koRow(tables, "work")!;
    expect(kept).toMatchObject({ status: "failed", text: null, source_hash: "" });
    expect(readManual(kept.manual)).toEqual([edit]);
    // цепочка доходит до перевода: новый текст, правка жива и накладывается с флажком (абзац оригинала изменился)
    await drive(db, ai, "work");
    const after = koRow(tables, "work") as unknown as BookChapter & { manual: unknown };
    expect(after.status).toBe("ready");
    expect(after.text).toBeTruthy();
    expect(readManual(after.manual)).toEqual([edit]);
    const newMain = tables.book_chapters!.find((r) => r.block === "work" && r.lang === "ru") as unknown as BookChapter;
    const shown = applyManual(after.text!.split(/\n{2,}/), readManual(after.manual), originWithManual(newMain, []));
    expect(shown[0]).toEqual({ text: edit.text, manual: true, check: true });
    expect(needsCheck(shown)).toBe(true);
  });

  it("без правок в переводе — как раньше: строки перевода удаляются при пересборке (байт в байт)", async () => {
    const { db, tables } = family("ru", LONGER);
    tables.families![0]!.book_langs = ["ru", "ko"];
    const ai = withKoTranslate([]);
    holder.edition = "standard";
    await drive(db, ai, "work");
    const story = tables.stories!.find((s) => s.block === "work")!;
    story.text_ru = `${LONGER.work} Потом я ещё десять лет учила молодых мастеров.`;
    story.transcript = story.text_ru;
    story.updated_at = "2026-12-18T13:00:00Z";
    await runChapterUnit(db, ai as never, key("work"));
    expect(koRow(tables, "work")).toBeUndefined();
  });

  it("семья без версии купила Короткую: правки прежней главы «Юность» (оригинал и перевод) переезжают в «Детство и юность»", async () => {
    const { db, tables } = family("ru", LONGER);
    tables.families![0]!.book_langs = ["ru", "ko"];
    const ai = withKoTranslate([]);
    for (const b of ["childhood", "youth"] as const) await drive(db, ai, b);
    const ruYouth = tables.book_chapters!.find((r) => r.block === "youth" && r.lang === "ru")!;
    const ruEdit: ManualEdit = { paragraph: 0, text: "Правка семьи про юность.", origin: "h-y", at: "2026-12-18T12:00:00Z" };
    const kEdit = koEdit(0, "젊은 시절, 가족의 수정.");
    ruYouth.manual = [ruEdit];
    koRow(tables, "youth")!.manual = [kEdit];

    holder.edition = "short";
    await drive(db, ai, "childhood");
    const head = tables.book_chapters!.filter((r) => r.block === "childhood");
    const ruHead = head.find((r) => r.lang === "ru")!;
    const paras = readStoredEdition(ruHead.scores)!.paras;
    const at = paras.indexOf("youth");
    expect(at).toBeGreaterThan(0);
    expect(readManual(ruHead.manual)).toEqual([{ ...ruEdit, paragraph: at }]);
    expect(readManual(head.find((r) => r.lang === "ko")!.manual)).toEqual([{ ...kEdit, paragraph: at }]);
    // у прежней главы «Юность» правок не осталось — ничего не задвоено
    expect(tables.book_chapters!.filter((r) => r.block === "youth").flatMap((r) => readManual(r.manual))).toEqual([]);
  });

  it("апгрейд Короткая → Стандарт: правка корейского абзаца «Юности» уходит в главу «Юность», правка «Детства» остаётся", async () => {
    const { db, tables } = family("ru", LONGER);
    tables.families![0]!.book_langs = ["ru", "ko"];
    const calls: Call[] = [];
    const ai = withKoTranslate(calls);
    holder.edition = "short";
    for (const g of bookGroups(profileFor("short"))) await drive(db, ai, g.head);
    const child = koRow(tables, "childhood")!;
    expect(child.status).toBe("ready");
    expect(String(child.text).split(/\n{2,}/)).toHaveLength(2);
    const childEdit = koEdit(0, "어린 시절, 가족의 수정.");
    const youthEdit = koEdit(1, "젊은 시절, 가족의 수정.");
    child.manual = [childEdit, youthEdit];

    holder.edition = "standard";
    for (const b of staleHeads(tables.book_chapters as unknown as BookChapter[], profileFor("standard"))) for (const w of (await drive(db, ai, b)).woken) await drive(db, ai, w);
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);

    expect(readManual(koRow(tables, "childhood")!.manual)).toEqual([childEdit]);
    expect(readManual(koRow(tables, "youth")!.manual)).toEqual([{ ...youthEdit, paragraph: 0 }]);
    for (const b of ["childhood", "youth"] as const) {
      const r = koRow(tables, b)! as unknown as BookChapter & { manual: unknown };
      expect(r.status, b).toBe("ready");
      const main = tables.book_chapters!.find((x) => x.block === b && x.lang === "ru") as unknown as BookChapter;
      const shown = applyManual(r.text!.split(/\n{2,}/), readManual(r.manual), originWithManual(main, []));
      // правка жива; её абзац оригинала сохранился при раскладке — флажка нет, иначе — «проверьте»
      expect(shown[0]!.manual, b).toBe(true);
    }
    // ни одна правка не потерялась
    const all = tables.book_chapters!.filter((r) => r.lang === "ko").flatMap((r) => readManual(r.manual).map((e) => e.text));
    expect(all.sort()).toEqual([childEdit.text, youthEdit.text].sort());
  });
});

// ── правки семьи, строки книги, уровень книги ────────────────────────────────────────────────────

describe("В1b · раскладка правок и строки книги", () => {
  const e = (paragraph: number): ManualEdit => ({ paragraph, text: `правка ${paragraph}`, origin: `h${paragraph}`, at: "2026-12-18" });

  it("правки объединённой главы — по главам своих разделов, номер абзаца — среди абзацев своего раздела", () => {
    const paras: LifeBlock[] = ["childhood", "childhood", "youth", "youth", "youth"];
    const out = splitManual([e(0), e(1), e(2), e(4)], paras, "childhood");
    expect(out.get("childhood")!.map((x) => x.paragraph)).toEqual([0, 1]);
    expect(out.get("youth")!.map((x) => x.paragraph)).toEqual([0, 2]);
    expect(out.get("youth")!.map((x) => x.text)).toEqual(["правка 2", "правка 4"]);
    // нет отметки состава — всё остаётся у «головы», ничего не теряется
    expect(splitManual([e(3)], null, "childhood").get("childhood")).toEqual([e(3)]);
  });

  it("строки книги: без версии — как есть; по версии — без строк, собранных другим составом, и без вошедших разделов", () => {
    const row = (block: LifeBlock, blocks?: LifeBlock[]) => ({ storyteller_id: ST, block, scores: blocks ? { edition: { blocks, paras: [] } } : {} });
    const rows = [row("roots"), row("childhood", ["childhood", "youth"]), row("youth"), row("work")];
    expect(editionRows(rows, null)).toEqual(rows);
    expect(editionRows(rows, profileFor("short")).map((r) => r.block)).toEqual(["roots", "childhood"]);
    expect(editionRows(rows, profileFor("standard")).map((r) => r.block)).toEqual(["roots", "youth", "work"]);
  });

  it("уровень книги: в Короткой нет «Слов нашей семьи», «Рецепта» и «Решений»; «Наказ» и древо — во всех версиях", () => {
    const level = { conflicts: [1], words: { words: [1], missing: [1] }, behest: [1], behestLines: [1], recipes: [1], profile: [1], unclear: [1] };
    expect(editionLevel(level, null)).toEqual(level);
    expect(editionLevel(level, "standard")).toEqual(level);
    expect(editionLevel(level, "full")).toEqual(level);
    expect(editionLevel(level, "short")).toEqual({ ...level, conflicts: [], words: { words: [], missing: [] }, recipes: [], profile: [], unclear: [] });
    // В3a: «Неясные места» Короткой видны админам, остальное скрытое версией — нет
    expect(editionLevel(level, "short", { admin: true })).toEqual({ ...level, conflicts: [], words: { words: [], missing: [] }, recipes: [], profile: [] });
    expect(extrasOf("short")).toEqual({ tree: true, nakaz: true, words: false, recipe: false, decisions: false });
    expect(extrasOf(null)).toEqual({ tree: true, nakaz: true, words: true, recipe: true, decisions: true });
  });
});

// ── PDF: оглавление и названия глав ──────────────────────────────────────────────────────────────

const DEMO_BOOK = { ...DEMO, voiceUrl: (id: string) => `https://kniga.example/listen/${id}`, builtAt: new Date("2026-12-18T00:00:00Z") };

describe("В1b · PDF: оглавление и названия глав по версии", () => {
  it("без версии — книга как сейчас (золотые PDF); Короткая — оглавление из глав версии, названия объединённых глав", () => {
    const json = (x: unknown) => JSON.stringify(x);
    const plain = composeBook(DEMO_BOOK);
    // без chapterTitles и без свёртки разделов — модель та же байт в байт
    expect(json(composeBook({ ...DEMO_BOOK, chapterTitles: mergedTitles(profileFor("standard")) }))).toBe(json(plain));
    const short = profileFor("short");
    const titles = mergedTitles(short);
    const folded = composeBook({ ...DEMO_BOOK, stories: DEMO_BOOK.stories.map((s) => foldBlock(short, s)), chapterTitles: titles });
    // ни один рассказ не потерян
    expect(folded.chapters.length + folded.legacy.chapters.length).toBe(plain.chapters.length + plain.legacy.chapters.length);
    const heads = new Set(bookGroups(short).map((g) => g.head));
    for (const c of [...folded.chapters, ...folded.legacy.chapters]) expect(heads.has(c.block as LifeBlock), String(c.block)).toBe(true);
    // оглавление: глав не больше пяти, названия объединённых — главы версии
    expect(folded.groups.length + (folded.legacy.chapters.length ? 1 : 0)).toBeLessThanOrEqual(5);
    const names = folded.groups.map((g) => g.ru);
    expect(names).toContain(titles.childhood!.ru);
    for (const b of ["youth", "love", "traditions"] as const) expect(folded.chapters.some((c) => c.block === b)).toBe(false);
  });
});

// ── В3c (контрольный аудит версий, docs/audit/2026-12-19-editions.md): краевые случаи сборки ───────

describe("В3c · контроль: «Добавить язык» у Короткой и возврат доплаты после готовой книги", () => {
  const ruRows = (tables: Record<string, Row[]>) => tables.book_chapters!.filter((r) => (r.lang ?? "ru") === "ru") as unknown as BookChapter[];

  it("Короткая, книга ru → докупили ko: перевод — у пяти глав версии, у вошедших разделов строк нет, оригинал не пересобирается; повторный проход — без вызовов", async () => {
    const { db, tables } = family("ru", LONGER);
    const calls: Call[] = [];
    const ai = withKoTranslate(calls);
    holder.edition = "short";
    for (const g of bookGroups(profileFor("short"))) await drive(db, ai, g.head);
    expect(calls.filter((c) => c.step === "translate")).toEqual([]);

    // «Добавить язык»: у книги теперь ru и ko
    tables.families![0]!.book_langs = ["ru", "ko"];
    calls.length = 0;
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    const ko = tables.book_chapters!.filter((r) => r.lang === "ko");
    expect(new Set(ko.map((r) => r.block))).toEqual(new Set(["roots", "childhood", "work", "hardship", "legacy"]));
    // перевод дошёл до конца у каждой главы версии: готов или (сценарный переводчик теряет год и место) отклонён проверками
    // перевода — тогда книга показывает переводы историй (как у любой книги без версии)
    for (const r of ko) expect(["ready", "failed"], String(r.block)).toContain(r.status);
    // корейская глава «Детство и юность» — оба раздела (абзац на рассказ, как у оригинала)
    expect(ko.find((r) => r.block === "childhood")!.status).toBe("ready");
    expect(String(ko.find((r) => r.block === "childhood")!.text).split(/\n{2,}/)).toHaveLength(2);
    // ни одной пересборки оригинала: «Добавить язык» — только переводы
    expect(calls.filter((c) => c.step === "assemble")).toEqual([]);
    // оригинал не трогали: глав по-прежнему 5, рассказы на месте
    expect(readyChapters(editionRows(ruRows(tables), profileFor("short")), ST).size).toBe(5);

    calls.length = 0;
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    expect(calls).toEqual([]);
  });

  it("возврат доплаты после готовой книги (Стандарт → снова Короткая): главы сливаются, ни рассказ, ни правка не теряются; «Корни» и «Слова внукам» без вызовов", async () => {
    const { db, tables } = family("ru", LONGER);
    const calls: Call[] = [];
    const ai = scriptedAi(calls);
    holder.edition = "standard";
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    expect(readyChapters(editionRows(ruRows(tables), profileFor("standard")), ST).size).toBe(8);
    const edit: ManualEdit = { paragraph: 0, text: "Правка семьи про юность.", origin: "h-y", at: "2026-12-18T12:00:00Z" };
    tables.book_chapters!.find((r) => r.block === "youth")!.manual = [edit];

    // возврат доплаты снял право на Стандарт — версия снова Короткая (lib/payments/editions.test.ts «возврат апгрейда»)
    holder.edition = "short";
    expect(staleHeads(ruRows(tables), profileFor("short"))).toEqual(["childhood", "work", "hardship"]);
    calls.length = 0;
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);
    for (const b of LIFE_BLOCKS) await drive(db, ai, b);

    const after = ruRows(tables);
    expect(staleHeads(after, profileFor("short"))).toEqual([]);
    const book = readyChapters(editionRows(after, profileFor("short")), ST);
    expect([...book.keys()].sort()).toEqual(["childhood", "hardship", "legacy", "roots", "work"]);
    // каждый рассказ — ровно в одной главе версии
    const printed = [...book.keys()].flatMap((b) => after.find((r) => r.block === b)!.story_order);
    expect([...printed].sort()).toEqual(LIFE_BLOCKS.map((b) => `s-${b}`).sort());
    // правка «Юности» — в объединённой главе, абзацем своего раздела; в прежней строке «Юность» её больше нет
    const head = tables.book_chapters!.find((r) => r.block === "childhood")!;
    const at = readStoredEdition(head.scores)!.paras.indexOf("youth");
    expect(at).toBeGreaterThan(0);
    expect(readManual(head.manual)).toEqual([{ ...edit, paragraph: at }]);
    expect(tables.book_chapters!.filter((r) => r.block === "youth").flatMap((r) => readManual(r.manual))).toEqual([]);
    // «Корни» и «Слова внукам» не пересобирались
    expect(calls.filter((c) => !c.link).some((c) => c.blocks.includes("roots") || c.blocks.includes("legacy"))).toBe(false);
  });
});
