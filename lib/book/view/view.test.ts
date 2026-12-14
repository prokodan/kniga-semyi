// U1 (#770, флаг book_nav): модель книги — разделы по костяку со статусами, глава на языках книги, куски текстом,
// «Послушать главу» по рассказам-источникам кусков, аудитории (семья / центр / киоск).
import { describe, expect, it } from "vitest";
import { KIM_YOUTH } from "@/lib/book/assemble/multi-topic.fixture";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { buildBookView, fragmentText, nextSection, sectionByKey, STATUS_LABEL, type BuildBookViewInput, type ViewStory } from "./build";
import { CAPABILITIES, capabilitiesFor } from "./capabilities";
import type { BookHrefs } from "./types";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const Y = KIM_YOUTH.id;
const R1 = "22222222-0000-4000-8000-000000000001";
const R2 = "22222222-0000-4000-8000-000000000002";
const W = "11111111-0000-4000-8000-000000000003";
const PIECE = "В шестьдесят втором пришёл агрономом в совхоз и в первый же день утонул в сапогах на чеке.";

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

const story = (id: string, block: LifeBlock | null, title: string, min: number, patch: Partial<ViewStory> = {}): ViewStory => ({
  id,
  storyteller_id: ST,
  block,
  status: "ready",
  parent_story_id: null,
  created_at: `2026-12-01T10:${String(min).padStart(2, "0")}:00Z`,
  title,
  ...patch,
});

const hrefs = (t: string): BookHrefs => ({
  hub: `/f/${t}`,
  section: (k) => `/f/${t}/chapter/${k}`,
  decisions: `/f/${t}/decisions`,
  names: `/f/${t}/names`,
  tree: `/f/${t}/tree`,
  book: `/book/${t}`,
  record: `/record/${t}`,
  extras: `/extras/${t}`,
  tales: `/f/${t}/tales`,
  checkout: `/checkout/${t}`,
});

function input(patch: Partial<BuildBookViewInput> = {}): BuildBookViewInput {
  return {
    familyId: "fam",
    familyName: "Семья Ким",
    langs: ["ru", "ko"],
    ko: true,
    storyteller: { id: ST, name: "Ким Чер Су", name_ko: "김철수", birth_year: 1940, death_year: null, birth_place: "Уштобе", gender: "m" },
    stories: [
      story(R1, "roots", "Уштобе", 1),
      story(R2, "roots", "Аппади", 2),
      story(Y, "youth", "Школа и институт", 3, { text_ru: KIM_YOUTH.text_ru }),
      story("11111111-0000-4000-8000-000000000009", "childhood", "", 4, { status: "editing" }),
      story("11111111-0000-4000-8000-00000000000a", "childhood", "Уточнение", 5, { parent_story_id: R1 }),
    ],
    rows: [
      row("roots", { story_order: [R2, R1], epigraph: "Рис сажали всей семьёй", title: "Дом у реки" }),
      row("roots", { lang: "ko", text: "강가의 집.\n\n둘째 문단." }),
      // «Работа» — глава из одного куска «Юности» (своих рассказов нет, #735)
      row("work", { story_order: [], scores: { fragments: { in: [{ storyId: Y, block: "youth", items: ["W1"], sentences: [3] }], out: [], kept: [] } } }),
      row("youth", { status: "assembling", text: null }),
    ],
    decisions: { open: [], done: [], recipes: [], views: [], words: [], count: 0 },
    caps: capabilitiesFor("family"),
    hrefs: hrefs("tok"),
    storyHref: (id) => `/chapter/${id}?token=tok`,
    listenHref: (st, b) => `/listen/chapter/${st}/${b}?s=sig`,
    ...patch,
  };
}

describe("модель книги: разделы по костяку", () => {
  it("все восемь разделов по порядку карты жизни; статусы — глава / рассказами / собирается / пока нет; номера — среди непустых", () => {
    const v = buildBookView(input());
    expect(v.sections.map((s) => [s.key, s.status, s.number])).toEqual([
      ["roots", "chapter", 1],
      ["childhood", "stories", 2],
      ["youth", "assembling", 3],
      ["work", "chapter", 4],
      ["love", "none", null],
      ["hardship", "none", null],
      ["traditions", "none", null],
      ["legacy", "none", null],
    ]);
    expect(v.sections.map((s) => STATUS_LABEL[s.status]).slice(0, 4)).toEqual(["глава", "рассказами", "собирается", "глава"]);
    // второй язык названия — корейский по карте жизни (книга с корейским)
    expect(v.sections[0]).toMatchObject({ ru: "Корни", second: "뿌리", secondLang: "ko" });
    expect(v.progress).toMatchObject({ covered: ["roots", "childhood", "youth"], stories: 4 });
    expect(v.storyteller).toMatchObject({ name: "Ким Чер Су", years: "1940 г. р.", birthPlace: "Уштобе", gender: "m" });
  });

  it("глава: тексты RU + второй язык, эпиграф, рассказы по порядку главы, «Послушать главу»", () => {
    const roots = sectionByKey(buildBookView(input()), "roots")!;
    expect(roots.chapter?.texts.map((t) => t.lang)).toEqual(["ru", "ko"]);
    expect(roots.chapter?.texts[0]).toMatchObject({ title: "Дом у реки", epigraph: "Рис сажали всей семьёй" });
    expect(roots.stories.map((s) => s.title)).toEqual(["Аппади", "Уштобе"]);
    expect(roots.stories[0]).toMatchObject({ state: "ready", href: `/chapter/${R2}?token=tok` });
    expect(roots).toMatchObject({ listenHref: `/listen/chapter/${ST}/roots?s=sig`, listenCount: 2 });
    // рассказ, который ещё готовится, без названия — «глава собирается…»
    expect(sectionByKey(buildBookView(input()), "childhood")!.stories.map((s) => [s.title, s.state])).toEqual([["глава собирается…", "pending"]]);
  });

  it("раздел из одних перенесённых кусков: ТЕКСТ куска с пометкой «Из рассказа …», «Послушать» считает рассказы-источники", () => {
    const work = sectionByKey(buildBookView(input()), "work")!;
    expect(work.stories).toEqual([]);
    expect(work.fragments).toEqual([
      {
        storyId: Y,
        storyTitle: "Школа и институт",
        from: "youth",
        fromRu: "Юность и учёба",
        caption: "Из рассказа «Школа и институт» (глава «Юность и учёба»)",
        text: PIECE,
        href: `/chapter/${Y}?token=tok`,
        inChapter: true,
      },
    ]);
    expect(work.listenCount).toBe(1);
  });

  it("текст куска — предложения рассказа по номерам разметки; рассказ стал короче — null", () => {
    const text = "Учился я в Талдыкоргане, в техникуме. После техникума меня послали агрономом в совхоз. Там я и остался на всю жизнь.";
    expect(fragmentText(text, [1])).toBe("После техникума меня послали агрономом в совхоз.");
    expect(fragmentText(text, [7])).toBeNull();
    expect(fragmentText(null, [1])).toBeNull();
  });

  it("кусок из главы, показанной главой, в раздел без главы — текстом у раздела-получателя (#685)", () => {
    const rows = [
      row("youth", { story_order: [Y], scores: { fragments: { out: [{ storyId: Y, block: "work", items: ["W1"], sentences: [3] }], in: [], kept: [] } } }),
    ];
    const v = buildBookView(input({ rows, stories: [story(Y, "youth", "Школа и институт", 3, { text_ru: KIM_YOUTH.text_ru }), story(W, "work", "Сорок лет на рисе", 4)] }));
    const work = sectionByKey(v, "work")!;
    expect(work.status).toBe("stories");
    expect(work.fragments.map((f) => [f.caption, f.text, f.inChapter])).toEqual([["Из рассказа «Школа и институт» (глава «Юность и учёба»)", PIECE, false]]);
  });

  it("«Следующая глава» пропускает разделы «пока нет»; рассказы без раздела — «Другие рассказы» в конце", () => {
    const v = buildBookView(input({ stories: [...input().stories, story("11111111-0000-4000-8000-00000000000b", null, "Без раздела", 9)] }));
    expect(nextSection(v, "roots")?.key).toBe("childhood");
    expect(nextSection(v, "work")?.key).toBe("other");
    expect(nextSection(v, "other")).toBeNull();
    expect(v.sections.at(-1)).toMatchObject({ key: "other", ru: "Другие рассказы", number: null, status: "stories" });
  });
});

describe("аудитории", () => {
  it("семья — всё; центр — чтение и свои действия; киоск — только чтение, без голосов и токенов", () => {
    expect(CAPABILITIES.family).toEqual({ canEdit: true, canDecide: true, showVoices: true, showTokens: true, adminActions: true });
    expect(CAPABILITIES.center).toEqual({ canEdit: false, canDecide: false, showVoices: true, showTokens: true, adminActions: true });
    expect(CAPABILITIES.kiosk).toEqual({ canEdit: false, canDecide: false, showVoices: false, showTokens: false, adminActions: false });
  });

  it("киоск: в модели нет ссылок с токеном, голосов и «Решений»; тексты глав и кусков — те же", () => {
    const family = buildBookView(input());
    const kiosk = buildBookView(input({ caps: capabilitiesFor("kiosk") }));
    expect(kiosk.decisions).toBeNull();
    expect(kiosk.voices).toBe(0);
    for (const s of kiosk.sections) {
      expect(s.listenHref).toBeNull();
      expect([...s.stories, ...s.later].every((x) => x.href === null)).toBe(true);
      expect(s.fragments.every((f) => f.href === null)).toBe(true);
    }
    expect(kiosk.sections.map((s) => s.chapter?.texts)).toEqual(family.sections.map((s) => s.chapter?.texts));
    expect(sectionByKey(kiosk, "work")!.fragments[0]!.text).toBe(PIECE);
    // центр видит голоса, но не решает за семью
    const center = buildBookView(input({ caps: capabilitiesFor("center") }));
    expect(center.decisions).toBeNull();
    expect(sectionByKey(center, "roots")!.listenHref).not.toBeNull();
  });
});

describe("U5: сводка модели для кабинета центра", () => {
  it("считает разделы карты жизни, где что-то есть: связные главы, собирается, рассказами", async () => {
    const { sectionCounts, sectionCountsText, viewsTotals } = await import("./summary");
    const v = buildBookView(input({ caps: capabilitiesFor("center") }));
    expect(sectionCounts(v)).toEqual({ chapter: 2, assembling: 1, stories: 1 });
    expect(sectionCountsText(sectionCounts(v))).toBe("2 связные главы · 1 собирается · 1 рассказами");
    expect(sectionCountsText({ chapter: 0, assembling: 0, stories: 0 })).toBe("глав пока нет");
    expect(sectionCountsText({ chapter: 5, assembling: 0, stories: 0 })).toBe("5 связных глав");
    expect(viewsTotals([v, v])).toEqual({ families: 2, chapter: 4, assembling: 2 });
  });

  it("центр: без «Решений», с голосами главы; «Другие рассказы» в счёт не идут", async () => {
    const { sectionCounts } = await import("./summary");
    const v = buildBookView(input({ caps: capabilitiesFor("center"), stories: [...input().stories, story("33333333-0000-4000-8000-000000000001", null, "Без раздела", 9)] }));
    expect(v.decisions).toBeNull();
    expect(v.sections.at(-1)!.key).toBe("other");
    expect(sectionCounts(v).stories).toBe(1);
    expect(v.sections.find((s) => s.key === "roots")!.listenHref).toMatch(/^\/listen\/chapter\//);
  });
});

describe("#894 (флаг record_loop): «Пропущено рассказчиком»", () => {
  it("раздел без рассказов, где все темы пропущены, — skipped (статус «пока нет», без номера и ссылки); без списка — как было", () => {
    const v = buildBookView(input({ skippedBlocks: ["hardship", "roots"] }));
    const hardship = sectionByKey(v, "hardship")!;
    expect(hardship).toMatchObject({ status: "none", skipped: true, number: null });
    // в разделе есть рассказы — он не «пропущен», даже если сюда попал
    expect(sectionByKey(v, "roots")!.skipped).toBeUndefined();
    expect(sectionByKey(buildBookView(input()), "hardship")!.skipped).toBeUndefined();
  });
});

describe("Д7a: раздел, где пропущены все вопросы (записи-отказы status skipped)", () => {
  const SKIP = "44444444-0000-4000-8000-000000000001";
  it("запись-отказ в разделе не делает его главой: «пока нет», без номера и «глава собирается…»; номера остальных не сдвигаются", () => {
    const skipped = story(SKIP, "hardship", "", 6, { status: "skipped" });
    const base = buildBookView(input());
    const v = buildBookView(input({ stories: [...input().stories, skipped], skippedBlocks: ["hardship"] }));
    const hardship = sectionByKey(v, "hardship")!;
    expect(hardship).toMatchObject({ status: "none", skipped: true, number: null, stories: [] });
    expect(v.sections.map((x) => [x.key, x.status, x.number])).toEqual(base.sections.map((x) => [x.key, x.status, x.number]));
    // пропущенное не считается «записано»
    expect(v.progress.covered).toEqual(base.progress.covered);
    expect(v.progress.stories).toBe(base.progress.stories);
  });
  it("в разделе есть и пропущенный, и обычный рассказ — в книге только обычный", () => {
    const skipped = story(SKIP, "roots", "", 6, { status: "skipped" });
    const v = buildBookView(input({ stories: [...input().stories, skipped] }));
    expect(sectionByKey(v, "roots")!.stories.map((x) => x.id)).not.toContain(SKIP);
    expect(sectionByKey(v, "roots")!.stories).toHaveLength(2);
  });
});

describe("Ф2 (флаг accounts_v1): «есть начало · N историй»", () => {
  const records = (["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"] as const).map((block) => ({
    block,
    status: "not_started" as const,
    told: 0,
    total: 3,
  }));

  it("вопросов главы не было, а истории есть (кусок другого рассказа, рассказы по другим ответам) — «есть начало · N историй», раздел кликабелен", () => {
    const v = buildBookView(input({ records, ux: true }));
    const work = sectionByKey(v, "work")!;
    expect(work.status).toBe("chapter");
    expect(work.record).toEqual({ status: "started", label: "есть начало · 1 история" });
    expect(v.hrefs.section(work.key)).toBe("/f/tok/chapter/work");
    expect(sectionByKey(v, "roots")!.record).toEqual({ status: "started", label: "есть начало · 2 истории" });
    expect(v.ux).toBe(true);
  });

  it("пустой раздел остаётся «ещё не начато»; без флага — как было", () => {
    const v = buildBookView(input({ records, ux: true }));
    expect(sectionByKey(v, "hardship")!.record).toEqual({ status: "not_started", label: "ещё не начато" });
    const off = buildBookView(input({ records }));
    expect(sectionByKey(off, "work")!.record).toEqual({ status: "not_started", label: "ещё не начато" });
    expect(off.ux).toBeUndefined();
  });

  it("другие статусы записи не трогаем", () => {
    const rec = records.map((r) => (r.block === "roots" ? { ...r, status: "recorded" as const } : r));
    expect(sectionByKey(buildBookView(input({ records: rec, ux: true })), "roots")!.record).toEqual({ status: "recorded", label: "записано" });
  });
});
