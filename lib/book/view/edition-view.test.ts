// В3a (#1495 #1504, флаг book_editions): веб-книга по профилю версии — у Короткой 5 глав, как в PDF; рассказы вошедших
// разделов — в главе «головы»; название объединённой главы — на языке показа (5 языков); старые ссылки разделов ведут в главу.
// Стандарт, Полная и семья без версии — модель байт в байт как раньше.
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { buildBookView, sectionByKey, type BuildBookViewInput, type ViewStory } from "./build";
import { capabilitiesFor } from "./capabilities";
import type { BookHrefs } from "./types";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const id = (n: number) => `33333333-0000-4000-8000-${String(n).padStart(12, "0")}`;

function row(block: LifeBlock, patch: Partial<ChapterRow> = {}): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block,
    lang: "ru",
    title: null,
    text: "Текст главы одним связным рассказом.\n\nВторой абзац главы.",
    story_order: [],
    captions: [],
    epigraph: null,
    source_hash: `h-${block}`,
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-03T00:00:00Z",
    updated_at: "2026-12-03T00:00:00Z",
    ...patch,
  } as ChapterRow;
}

const story = (n: number, block: LifeBlock, title: string): ViewStory => ({
  id: id(n),
  storyteller_id: ST,
  block,
  status: "ready",
  parent_story_id: null,
  created_at: `2026-12-01T10:${String(n).padStart(2, "0")}:00Z`,
  title,
});

const hrefs: BookHrefs = {
  hub: "/f/tok",
  section: (k) => `/f/tok/chapter/${k}`,
  decisions: null,
  names: null,
  tree: null,
  book: null,
  record: null,
  extras: null,
  tales: null,
  checkout: null,
};

// у Короткой глава «Детство и юность» собрана в строку «Детства» (отметка состава scores.edition), у «Юности» строки нет
const STORIES = [story(1, "roots", "Аул"), story(2, "childhood", "Речка"), story(3, "youth", "Школа"), story(4, "work", "Завод"), story(5, "love", "Свадьба"), story(6, "legacy", "Совет")];
const SHORT_ROWS = [
  row("roots", { story_order: [id(1)] }),
  row("childhood", { story_order: [id(2), id(3)], scores: { edition: { blocks: ["childhood", "youth"], paras: ["childhood", "youth"] } } }),
];

function input(patch: Partial<BuildBookViewInput> = {}): BuildBookViewInput {
  return {
    familyId: "fam",
    familyName: "Семья",
    langs: ["ru"],
    ko: false,
    storyteller: { id: ST, name: "Рассказчица", name_ko: null, birth_year: 1940, death_year: null, birth_place: null, gender: "f" },
    stories: STORIES,
    rows: SHORT_ROWS,
    decisions: null,
    caps: capabilitiesFor("family"),
    hrefs,
    storyHref: (x) => `/chapter/${x}`,
    listenHref: (st, b) => `/listen/chapter/${st}/${b}`,
    ...patch,
  };
}

describe("#1495 · веб-книга Короткой — 5 глав по профилю", () => {
  it("разделы = главы версии; рассказы «Юности» — в главе «Детство и юность»; номера среди непустых", () => {
    const v = buildBookView(input({ profile: EDITION_PROFILES.short }));
    expect(v.sections.map((s) => s.key)).toEqual(["roots", "childhood", "work", "hardship", "legacy"]);
    const ch = v.sections.find((s) => s.key === "childhood")!;
    expect(ch.blocks).toEqual(["childhood", "youth"]);
    expect(ch.status).toBe("chapter");
    expect(ch.stories.map((s) => s.id)).toEqual([id(2), id(3)]);
    // «Работа и семья» — рассказы «Работы» и «Любви» вместе (главы ещё нет — рассказами)
    const work = v.sections.find((s) => s.key === "work")!;
    expect(work.status).toBe("stories");
    expect(work.stories.map((s) => s.id).sort()).toEqual([id(4), id(5)].sort());
    expect(v.sections.map((s) => s.number)).toEqual([1, 2, 3, null, 4]);
    // ни один рассказ не потерян
    expect(v.sections.flatMap((s) => [...s.stories, ...s.later].map((x) => x.id)).sort()).toEqual(STORIES.map((s) => s.id).sort());
    // охват — по разделам карты жизни, как записано
    expect(v.progress.covered).toEqual(["roots", "childhood", "youth", "work", "love", "legacy"]);
  });

  it("старая ссылка раздела, вошедшего в главу (/chapter/youth), ведёт в главу «Детство и юность»", () => {
    const v = buildBookView(input({ profile: EDITION_PROFILES.short }));
    expect(sectionByKey(v, "youth")?.key).toBe("childhood");
    expect(sectionByKey(v, "traditions")?.key).toBe("hardship");
  });

  it("глава, собранная прежним составом (апгрейд Короткая → Стандарт ещё не пересобрал), рассказами, без потерь", () => {
    const v = buildBookView(input({ profile: EDITION_PROFILES.standard }));
    expect(v.sections).toHaveLength(8);
    // строка «Детства», собранная вместе с «Юностью», в Стандарте не показывается — оба раздела рассказами
    expect(v.sections.find((s) => s.key === "childhood")).toMatchObject({ status: "stories", stories: [{ id: id(2) }] });
    expect(v.sections.find((s) => s.key === "youth")).toMatchObject({ status: "stories", stories: [{ id: id(3) }] });
    // Стандарт с главами одного раздела — модель как без версии
    const plain = [row("roots", { story_order: [id(1)] }), row("childhood", { story_order: [id(2)] })];
    expect(buildBookView(input({ profile: EDITION_PROFILES.standard, rows: plain }))).toEqual(buildBookView(input({ rows: plain })));
  });
});

describe("#1504 · названия объединённых глав — на 5 языках", () => {
  const cases = [
    ["ru", "Детство и юность", "Работа и семья", "Что пережили и что храним"],
    ["kk", "Балалық пен жастық шақ", "Еңбек пен отбасы", "Басымыздан өткен мен сақтағанымыз"],
    ["ko", "어린 시절과 청춘", "일과 가족", "견뎌 낸 시절과 지켜 온 것"],
    ["en", "Childhood and Youth", "Work and Family", "What We Lived Through and What We Keep"],
    ["uk", "Дитинство і юність", "Робота і родина", "Що пережили і що бережемо"],
  ] as const;
  for (const [locale, a, b, c] of cases) {
    it(`${locale}: оглавление хаба и книги`, () => {
      const v = buildBookView(input({ profile: EDITION_PROFILES.short, locale }));
      expect(v.sections.filter((s) => s.blocks).map((s) => s.ru)).toEqual([a, b, c]);
    });
  }
  it("книга с корейским: второе название — корейское название главы версии", () => {
    const v = buildBookView(input({ profile: EDITION_PROFILES.short, langs: ["ru", "ko"], ko: true }));
    const ch = v.sections.find((s) => s.key === "childhood")!;
    expect([ch.ru, ch.second]).toEqual(["Детство и юность", "어린 시절과 청춘"]);
  });
  it("без версии — восемь разделов карты жизни, как раньше", () => {
    const v = buildBookView(input());
    expect(v.sections.map((s) => s.key)).toEqual(["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"]);
    expect(v.sections.some((s) => s.blocks)).toBe(false);
  });
});
