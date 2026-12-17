// Л6a (#1382, флаг book_any_lang): кусок главы на странице книги — на языке книги: у истории на языке рассказа текст куска
// берётся из её оригинала (предложения глава считала по нему), у старой истории — из русского текста, как было.
import { describe, expect, it } from "vitest";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { bookDisplay } from "@/lib/book/display";
import { buildBookView, sectionByKey, type BuildBookViewInput, type ViewStory } from "./build";
import { capabilitiesFor } from "./capabilities";
import type { BookHrefs } from "./types";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const Y = "22222222-0000-4000-8000-000000000001";
const W = "22222222-0000-4000-8000-000000000002";

function row(block: LifeBlock, patch: Partial<ChapterRow> = {}): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block,
    lang: "ru",
    title: null,
    text: "Текст главы.\n\nВторой абзац.",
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
    created_at: "2026-12-16T00:00:00Z",
    updated_at: "2026-12-16T00:00:00Z",
    ...patch,
  } as ChapterRow;
}

const hrefs: BookHrefs = { hub: "/f/t", section: (k) => `/f/t/chapter/${k}`, decisions: null, names: null, tree: null, book: null, record: null, extras: null, tales: null, checkout: null };

const story = (id: string, block: LifeBlock, patch: Partial<ViewStory> = {}): ViewStory => ({ id, storyteller_id: ST, block, status: "ready", parent_story_id: null, created_at: "2026-12-16T10:00:00Z", ...patch });

function input(langs: BuildBookViewInput["langs"], rows: ChapterRow[], stories: ViewStory[]): BuildBookViewInput {
  return {
    familyId: "fam",
    familyName: "Семья",
    langs,
    ko: false,
    display: bookDisplay(langs, true),
    storyteller: { id: ST, name: "Рассказчик", name_ko: null, birth_year: 1940, death_year: null, birth_place: null, gender: "f" },
    stories,
    rows,
    decisions: null,
    caps: capabilitiesFor("family"),
    hrefs,
    storyHref: (id) => `/chapter/${id}`,
    listenHref: (st, b) => `/listen/chapter/${st}/${b}`,
  };
}

const piece = { fragments: { in: [{ storyId: Y, block: "youth", items: ["W1"], sentences: [1] }], out: [], kept: [] } };

describe("Л6a: кусок главы на языке книги", () => {
  it("книга «только kk»: кусок — казахский текст оригинала истории, заголовок — оригинала", () => {
    const rows = [row("work", { lang: "kk", text: "Жұмыс туралы.\n\nЕкінші абзац.", story_order: [W], scores: { origin: "kk", ...piece } }), row("youth", { lang: "kk", status: "assembling", text: null, scores: { origin: "kk" } })];
    const stories = [
      story(Y, "youth", { title: "Мектеп", original: { lang: "kk", title: "Мектеп", text: "Мектепте оқыдым. Кейін совхозға агроном болып бардым. Сосын үйлендім." } }),
      story(W, "work", { title: "Жұмыс", original: { lang: "kk", title: "Жұмыс", text: "Жұмыс туралы." } }),
    ];
    const work = sectionByKey(buildBookView(input(["kk"], rows, stories)), "work")!;
    expect(work.status).toBe("chapter");
    expect(work.fragments.map((f) => [f.storyTitle, f.text])).toEqual([["Мектеп", "Кейін совхозға агроном болып бардым."]]);
  });

  it("книга «только en»: кусок — английский оригинал", () => {
    const rows = [row("work", { lang: "en", text: "About work.\n\nSecond.", story_order: [W], scores: { origin: "en", ...piece } })];
    const stories = [story(Y, "youth", { title: "School", original: { lang: "en", title: "School", text: "I went to school. Later I became an agronomist. Then I married." } }), story(W, "work", { title: "Work" })];
    expect(sectionByKey(buildBookView(input(["en"], rows, stories)), "work")!.fragments[0]!.text).toBe("Later I became an agronomist.");
  });

  it("глава на другом языке, чем оригинал истории, — без текста куска (только ссылка), а не чужой язык", () => {
    const rows = [row("work", { lang: "en", text: "About work.\n\nSecond.", story_order: [W], scores: { origin: "en", ...piece } })];
    const stories = [story(Y, "youth", { title: "Мектеп", original: { lang: "kk", title: "Мектеп", text: "Мектепте оқыдым. Кейін агроном болдым. Сосын үйлендім." } }), story(W, "work")];
    expect(sectionByKey(buildBookView(input(["en"], rows, stories)), "work")!.fragments[0]!.text).toBeNull();
  });

  it("старая история (без оригинала) — русский текст, как было", () => {
    const rows = [row("work", { story_order: [W], scores: piece })];
    const stories = [story(Y, "youth", { title: "Школа", text_ru: "Учился в школе. Потом стал агрономом. Потом женился." }), story(W, "work")];
    expect(sectionByKey(buildBookView(input(["ru"], rows, stories)), "work")!.fragments[0]!.text).toBe("Потом стал агрономом.");
  });
});
