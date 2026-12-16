// Л2c (#1336, флаг book_any_lang): модель книги на любом языке — названия разделов на языках книги, глава на основном и
// втором языке, служебная русская строка не видна; прежние пары с флагом — та же модель, что без него.
import { describe, expect, it } from "vitest";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { bookDisplay } from "@/lib/book/display";
import { buildBookView, sectionByKey, type BuildBookViewInput } from "./build";
import { capabilitiesFor } from "./capabilities";
import type { BookHrefs } from "./types";
import { sectionEdit } from "./load-pure";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const R1 = "22222222-0000-4000-8000-000000000001";

function row(block: LifeBlock, patch: Partial<ChapterRow> = {}): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block,
    lang: "ru",
    title: null,
    text: "Текст главы.\n\nВторой абзац.",
    story_order: [R1],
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

const hrefs: BookHrefs = {
  hub: "/f/t",
  section: (k) => `/f/t/chapter/${k}`,
  decisions: null,
  names: null,
  tree: null,
  book: null,
  record: null,
  extras: null,
  tales: null,
  checkout: null,
};

function input(langs: BuildBookViewInput["langs"], rows: ChapterRow[], patch: Partial<BuildBookViewInput> = {}): BuildBookViewInput {
  return {
    familyId: "fam",
    familyName: "Семья",
    langs,
    ko: langs.slice(0, 2).includes("ko") && langs[0] === "ru",
    storyteller: { id: ST, name: "Рассказчик", name_ko: null, birth_year: 1940, death_year: null, birth_place: null, gender: "f" },
    stories: [{ id: R1, storyteller_id: ST, block: "roots", status: "ready", parent_story_id: null, created_at: "2026-12-16T10:00:00Z", title: "Ауыл" }],
    rows,
    decisions: null,
    caps: capabilitiesFor("family"),
    hrefs,
    storyHref: (id) => `/chapter/${id}`,
    listenHref: (st, b) => `/listen/chapter/${st}/${b}`,
    ...patch,
  };
}

const kk = row("roots", { lang: "kk", text: "Ауылда тудым.\n\nЕкінші абзац.", scores: { origin: "kk" } });
const en = row("roots", { lang: "en", text: "I was born in a village.\n\nSecond paragraph.", scores: { from: "kk" } });
const ruService = row("roots", { lang: "ru", scores: { from: "kk" } });

describe("Л2c: модель книги на любом языке", () => {
  it("kk | en: названия разделов — «Тамырлар · Roots», глава — kk, следом en; русского нет", () => {
    const v = buildBookView(input(["kk", "en"], [kk, en, ruService], { display: bookDisplay(["kk", "en"], true) }));
    const roots = sectionByKey(v, "roots")!;
    expect(roots).toMatchObject({ ru: "Тамырлар", titleLang: "kk", second: "Roots", secondLang: "en", status: "chapter" });
    expect(roots.chapter?.texts.map((t) => t.lang)).toEqual(["kk", "en"]);
    expect(v.sections.map((s) => s.ru)).toContain("Немерелерге сөз");
    expect(v.display).toMatchObject({ main: "kk", second: "en", mode: "spread" });
    expect(v.ko).toBe(false);
  });

  it("kk моно: глава без колонок и без второго названия", () => {
    const roots = sectionByKey(buildBookView(input(["kk"], [kk], { display: bookDisplay(["kk"], true) })), "roots")!;
    expect(roots).toMatchObject({ ru: "Тамырлар", second: null, secondLang: null });
    expect(roots.chapter?.texts.map((t) => t.lang)).toEqual(["kk"]);
  });

  it("en моно, перевода на английский ещё нет: раздел рассказами (не «глава» по-русски)", () => {
    const roots = sectionByKey(buildBookView(input(["en"], [row("roots")], { display: bookDisplay(["en"], true) })), "roots")!;
    expect(roots.ru).toBe("Roots");
    expect(roots.status).toBe("stories");
  });

  it("ru,ko и ru,kk с флагом — модель та же, что без флага (#411: результат прежний)", () => {
    const ko = row("roots", { lang: "ko", text: "첫 문단.\n\n둘째 문단." });
    for (const [langs, rows] of [
      [["ru", "ko"], [row("roots"), ko]],
      [["ru", "kk"], [row("roots"), row("roots", { lang: "kk", text: "Бір.\n\nЕкі." })]],
    ] as const) {
      const off = buildBookView(input([...langs], [...rows]));
      const on = buildBookView(input([...langs], [...rows], { display: bookDisplay([...langs], true) }));
      expect(on).toEqual(off);
    }
  });

  it("правка абзаца: абзацы на языках главы, флажок check — оригинал изменился после правки", () => {
    const manual = { en: [{ paragraph: 0, text: "I was born in a small village.", origin: "stale", at: "2026-12-16T00:00:00Z" }] };
    const edit = sectionEdit(manual, [kk, en], ["kk", "en"]);
    expect(edit.map((l) => l.lang)).toEqual(["kk", "en"]);
    expect(edit[1]!.paras[0]).toEqual({ text: "I was born in a small village.", manual: true, check: true });
    expect(edit[0]!.paras.every((p) => !p.manual)).toBe(true);
  });
});
