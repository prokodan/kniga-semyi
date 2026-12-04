// #200: «Архив» и «▶ Показ» киоска — только семьи киоска с archive_consent, без токенов, ссылок с токеном и голоса.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { buildShow, pickShowRows, viewSlides } from "./archive";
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
  const show = buildShow(pickShowRows(all));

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
    expect(buildShow(pickShowRows({ ...all, stories: [] }))).toEqual([]);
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
    const rows = pickShowRows({ ...all, stories: [...all.stories, story("c3", "k1", "roots", "2026-11-21T12:30:00Z")] });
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
    const rows = pickShowRows(all);
    const k1 = all.stories.filter((s) => s.family_id === "k1");
    const view = buildBookView({
      familyId: "k1",
      familyName: "Семья k1",
      langs: ["ru", "ko"],
      ko: true,
      storyteller: { id: "st-k1", name: "Ли Нина", name_ko: null, birth_year: 1938, death_year: null, birth_place: "Уштобе" },
      stories: k1,
      rows: chapters,
      assembler: true,
      multiTopic: false,
      tree: false,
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
