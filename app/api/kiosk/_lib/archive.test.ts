// #200: «Архив» и «▶ Показ» киоска — только семьи киоска с archive_consent, без токенов, ссылок с токеном и голоса.
import { AKNC } from "@/lib/centers/ids";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { buildShow, pickShowRows, viewSlides } from "./archive";
import { toShowBooks } from "./show2-core";
import { buildBookView } from "@/lib/book/view/build";
import { capabilitiesFor } from "@/lib/book/view/capabilities";
import type { Family, Story, Storyteller } from "@/lib/types";

const fam = (id: string, over: Partial<Family> = {}) =>
  ({
    id,
    name: `Семья ${id}`,
    access_token: `tok-${id}`,
    source: "kiosk",
    archive_consent: true,
    is_demo: false,
    created_at: "2026-11-20T10:00:00Z",
    ...over,
  }) as Family;
const st = (family_id: string, name: string) =>
  ({ id: `st-${family_id}`, family_id, name, name_ko: null, birth_year: 1938, birth_place: "Уштобе", created_at: "2026-11-20T10:00:00Z" }) as Storyteller;
const story = (id: string, family_id: string, block: string, created_at: string, over: Partial<Story> = {}) =>
  ({
    id,
    family_id,
    storyteller_id: `st-${family_id}`,
    block,
    title: `Глава ${id}`,
    title_ko: `장 ${id}`,
    quote: "Помню как вчера",
    quote_ko: "어제 일처럼 기억난다",
    text_ru: `Текст ${id}`,
    text_ko: `본문 ${id}`,
    audio_url: `audio/${id}.m4a`,
    status: "ready",
    parent_story_id: null,
    created_at,
    ...over,
  }) as unknown as Story;

describe("архив киоска", () => {
  const all = {
    families: [
      fam("k1", { created_at: "2026-11-21T10:00:00Z" }),
      fam("demo", { is_demo: true }),
      fam("noconsent", { archive_consent: false }),
      fam("family", { source: "family" as Family["source"] }),
    ],
    storytellers: [st("k1", "Пак Анна"), st("demo", "Ли Нина"), st("noconsent", "Скрытая"), st("family", "Из дома")],
    stories: [
      story("c2", "k1", "work", "2026-11-21T11:00:00Z"),
      story("c1", "k1", "roots", "2026-11-21T12:00:00Z"),
      story("draft", "k1", "love", "2026-11-21T13:00:00Z", { status: "editing" } as Partial<Story>),
      story("fu", "k1", "love", "2026-11-21T14:00:00Z", { parent_story_id: "c1" } as Partial<Story>),
      story("d1", "demo", "childhood", "2026-11-20T11:00:00Z"),
      story("x", "noconsent", "roots", "2026-11-20T11:00:00Z"),
      story("y", "family", "roots", "2026-11-20T11:00:00Z"),
    ],
  };
  const show = buildShow(pickShowRows(AKNC, all));

  it("только киоск + archive_consent, демо — да; по времени создания", () => {
    expect(show.map((f) => f.name)).toEqual(["Ли Нина", "Пак Анна"]);
  });

  it("главы: только готовые основные, по карте жизни, RU и KR", () => {
    const k1 = show.find((f) => f.id === "k1")!;
    expect(k1.chapters.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(k1.chapters[0]).toMatchObject({ title: "Глава c1", titleKo: "장 c1", textRu: "Текст c1", textKo: "본문 c1", quoteKo: "어제 일처럼 기억난다" });
    expect(k1).toMatchObject({ birthYear: 1938, birthPlace: "Уштобе", isDemo: false });
  });

  it("никаких токенов, ссылок с токеном и голоса", () => {
    const json = JSON.stringify(show);
    expect(json).not.toMatch(/tok-|access_token|\/f\/|\/book\/|\/chapter\/|\/draft|token=|audio|listen/);
  });

  it("семья без готовых глав не показывается", () => {
    expect(buildShow(pickShowRows(AKNC, { ...all, stories: [] }))).toEqual([]);
  });

  it("#729: книга 2.0 — раздел с готовой связной главой одной главой, остальные разделы рассказами; без флага — как было", () => {
    const row = (over: Record<string, unknown>) =>
      ({
        id: `bc-${String(over.block)}-${String(over.lang ?? "ru")}`,
        family_id: "k1",
        storyteller_id: "st-k1",
        block: "roots",
        lang: "ru",
        title: "Мы из Уштобе",
        text: "Отец привёз нас осенью.\n\nМама пекла хлеб.",
        captions: [],
        epigraph: "Корень у нас один",
        story_order: ["c1"],
        source_hash: "h1",
        status: "ready",
        created_at: "2026-11-21T15:00:00Z",
        updated_at: "2026-11-21T15:00:00Z",
        ...over,
      }) as never;
    const chapters = [row({}), row({ lang: "ko", title: "우슈토베에서", text: "아버지는 가을에.", epigraph: "뿌리는 하나" }), row({ block: "work", status: "assembling", text: null })];
    const rows = pickShowRows(AKNC, { ...all, stories: [...all.stories, story("c3", "k1", "roots", "2026-11-21T12:30:00Z")] });
    const v2 = buildShow({ ...rows, assembled: { familyIds: ["k1"], chapters } }).find((f) => f.id === "k1")!;
    expect(v2.chapters.map((c) => c.id)).toEqual(["chapter-st-k1-roots", "c2"]);
    expect(v2.chapters[0]).toEqual({
      id: "chapter-st-k1-roots",
      section: "Корни",
      sectionKo: expect.any(String),
      title: "Мы из Уштобе",
      titleKo: "우슈토베에서",
      quote: "Корень у нас один",
      quoteKo: "뿌리는 하나",
      textRu: "Отец привёз нас осенью.\n\nМама пекла хлеб.",
      textKo: "아버지는 가을에.",
      linked: true,
    });
    expect(JSON.stringify(v2)).not.toMatch(/tok-|access_token|\/f\/|\/book\/|\/chapter\/|\/draft|token=|audio|listen/);
    // семья не в списке сборщика — витрина v1, поля linked нет
    const v1 = buildShow({ ...rows, assembled: { familyIds: [], chapters } }).find((f) => f.id === "k1")!;
    expect(v1.chapters.map((c) => c.id)).toEqual(["c1", "c3", "c2"]);
    expect(v1.chapters.some((c) => "linked" in c)).toBe(false);
  });

  it("U5: семья на книжном модуле — слайды из модели книги киоска: глава одним слайдом, рассказы раздела без главы, без токенов и голоса", () => {
    const row = (over: Record<string, unknown>) =>
      ({
        id: `bc-${String(over.block)}-${String(over.lang ?? "ru")}`,
        family_id: "k1",
        storyteller_id: "st-k1",
        block: "roots",
        lang: "ru",
        title: "Мы из Уштобе",
        text: "Отец привёз нас осенью.\n\nМама пекла хлеб.",
        captions: [],
        epigraph: "Корень у нас один",
        story_order: ["c1"],
        source_hash: "h1",
        status: "ready",
        scores: {},
        created_at: "2026-11-21T15:00:00Z",
        updated_at: "2026-11-21T15:00:00Z",
        ...over,
      }) as never;
    const chapters = [row({}), row({ lang: "ko", title: "우슈토베에서", text: "아버지는 가을에.", epigraph: "뿌리는 하나" })];
    const rows = pickShowRows(AKNC, all);
    const k1 = all.stories.filter((s) => s.family_id === "k1");
    const view = buildBookView({
      familyId: "k1",
      familyName: "Семья k1",
      langs: ["ru", "ko"],
      ko: true,
      storyteller: { id: "st-k1", name: "Ли Нина", name_ko: null, birth_year: 1938, death_year: null, birth_place: "Уштобе" },
      stories: k1,
      rows: chapters,
      decisions: null,
      caps: capabilitiesFor("kiosk"),
      hrefs: { hub: null, section: () => null, decisions: null, names: null, tree: null, book: null, record: null, extras: null, tales: null, checkout: null },
      storyHref: () => null,
      listenHref: () => null,
    });
    const slides = viewSlides(view, rows.stories);
    expect(slides.map((c) => c.id)).toEqual(["chapter-st-k1-roots", "c2"]);
    expect(slides[0]).toMatchObject({ title: "Мы из Уштобе", titleKo: "우슈토베에서", quoteKo: "뿌리는 하나", linked: true });
    const shown = buildShow({ ...rows, views: new Map([["k1", view]]) }).find((f) => f.id === "k1")!;
    expect(shown.chapters.map((c) => c.id)).toEqual(["chapter-st-k1-roots", "c2"]);
    expect(JSON.stringify(shown)).not.toMatch(/tok-|access_token|\/f\/|\/book\/|\/chapter\/|\/draft|token=|audio|listen/);
    // остальные семьи — как раньше
    expect(buildShow({ ...rows, views: new Map([["k1", view]]) }).filter((f) => f.id !== "k1")).toEqual(buildShow(rows).filter((f) => f.id !== "k1"));
  });
});

describe("Л6b (#1382): история на языке рассказа в киоске", () => {
  const nat = story("n1", "k1", "roots", "2026-11-21T11:00:00Z", { title: null, title_ko: null, quote: null, quote_ko: null, text_ru: null, text_ko: null } as Partial<Story>);
  const base = { families: [fam("k1")], storytellers: [st("k1", "Пак Анна")], stories: [nat, story("c2", "k1", "work", "2026-11-21T12:00:00Z")] };
  const texts = [
    { story_id: "n1", lang: "kk" as const, title: "Үштөбе", text: "Мен Үштөбеде тудым.", quote: "Тамыр бір", is_original: true },
    { story_id: "n1", lang: "ko" as const, title: "우슈토베", text: "나는 우슈토베에서 태어났다.", quote: "뿌리는 하나" },
  ];

  it("без story_texts — как раньше: история без русского текста не показывается", () => {
    expect(buildShow(pickShowRows(AKNC, base))[0]!.chapters.map((c) => c.id)).toEqual(["c2"]);
  });

  it("со строками story_texts — показывается оригиналом, старая история — прежним слайдом", () => {
    const shown = buildShow({ ...pickShowRows(AKNC, base), texts })[0]!;
    expect(shown.chapters.map((c) => c.id)).toEqual(["n1", "c2"]);
    expect(shown.chapters[0]).toMatchObject({ title: "Үштөбе", textRu: "Мен Үштөбеде тудым.", quote: "Тамыр бір", textKo: null });
    expect(shown.chapters[1]).toEqual(buildShow(pickShowRows(AKNC, base))[0]!.chapters[0]);
  });

  it("книга на любом языке (display.any): основной язык книги, второй — корейский", () => {
    const view = { display: { any: true, langs: ["kk", "ko"], main: "kk", second: "ko", mode: "spread" }, sections: [], storyteller: null } as never;
    const slides = viewSlides({ ...(view as object), sections: [{ status: "ready", block: "roots", key: "roots", chapter: null, stories: [{ id: "n1" }], later: [], fragments: [] }] } as never, pickShowRows(AKNC, base).stories, {}, texts);
    expect(slides).toHaveLength(1);
    expect(slides[0]).toMatchObject({ id: "n1", title: "Үштөбе", textRu: "Мен Үштөбеде тудым.", titleKo: "우슈토베", textKo: "나는 우슈토베에서 태어났다." });
  });

  // Л9a (#1390): второй язык разворота — любой язык книги (en / uk / ru), подписи раздела на нём, lang у основного текста
  const any = (langs: string[], main: string, second: string | null) =>
    ({ display: { any: true, langs, main, second, mode: "spread" }, storyteller: null, sections: [{ status: "ready", block: "roots", key: "roots", chapter: null, stories: [{ id: "n1" }], later: [], fragments: [] }] }) as never;
  const textsRu = [...texts, { story_id: "n1", lang: "ru" as const, title: "Уштобе", text: "Я родилась в Уштобе.", quote: "Корень один" }];

  it("книга kk,ru: основной — казахский, второй — русский; раздел «Тамырлар | Корни»; витрина — lang kk, lang2 ru", () => {
    const slides = viewSlides(any(["kk", "ru"], "kk", "ru"), pickShowRows(AKNC, base).stories, {}, textsRu);
    expect(slides[0]).toMatchObject({ section: "Тамырлар", section2: "Корни", lang: "kk", lang2: "ru", textRu: "Мен Үштөбеде тудым.", textKo: "Я родилась в Уштобе." });
    const books = toShowBooks([{ id: "k1", isDemo: false, name: "Пак Анна", nameKo: "박안나", birthYear: null, birthPlace: null, chapters: slides }], new Map([["k1", "archive"]]));
    expect(books[0]).toMatchObject({ lang: "kk", lang2: "ru", nameKo: null });
    expect(books[0]!.chapters[0]).toMatchObject({ section: "Тамырлар", section2: "Корни", second: "Я родилась в Уштобе." });
  });

  it("книга en,ko и uk,ru: второй язык — свой, основной — с lang", () => {
    const en = [{ story_id: "n1", lang: "en" as const, title: "Ushtobe", text: "I was born in Ushtobe.", quote: "", is_original: true }, { story_id: "n1", lang: "ko" as const, title: "우슈토베", text: "나는 우슈토베에서 태어났다.", quote: "" }];
    expect(viewSlides(any(["en", "ko"], "en", "ko"), pickShowRows(AKNC, base).stories, {}, en)[0]).toMatchObject({ section: "Roots", section2: "뿌리", lang: "en", textKo: "나는 우슈토베에서 태어났다." });
    const uk = [{ story_id: "n1", lang: "uk" as const, title: "Уштобе", text: "Я народилася в Уштобе.", quote: "", is_original: true }, { story_id: "n1", lang: "ru" as const, title: "Уштобе", text: "Я родилась в Уштобе.", quote: "" }];
    expect(viewSlides(any(["uk", "ru"], "uk", "ru"), pickShowRows(AKNC, base).stories, {}, uk)[0]).toMatchObject({ section: "Коріння", section2: "Корни", lang: "uk", lang2: "ru" });
  });

  it("#1931: книга ru,tr — второй язык турецкий: текст и подпись раздела на нём", () => {
    const tr = [{ story_id: "n1", lang: "ru" as const, title: "Уштобе", text: "Я родилась в Уштобе.", quote: "", is_original: true }, { story_id: "n1", lang: "tr" as const, title: "Üştöbe", text: "Üştöbe'de doğdum.", quote: "" }];
    expect(viewSlides(any(["ru", "tr"], "ru", "tr"), pickShowRows(AKNC, base).stories, {}, tr)[0]).toMatchObject({ section: "Корни", section2: "Kökler", lang2: "tr", textKo: "Üştöbe'de doğdum." });
  });

  it("прежние книги RU | KR и RU | KZ — без новых полей (байт в байт)", () => {
    const books = toShowBooks(buildShow(pickShowRows(AKNC, { ...base, stories: [story("c2", "k1", "work", "2026-11-21T12:00:00Z")] })), new Map([["k1", "archive"]]));
    for (const b of books) {
      expect(b.lang).toBeUndefined();
      expect(["ko", "kk", null]).toContain(b.lang2);
    }
  });
});
