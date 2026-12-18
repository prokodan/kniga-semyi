// [Л7-аудит] Матрица паритета, шаги «уровень книги» и «PDF»: подписи книги на шести языках и настоящая сборка PDF
// (react-pdf, шрифты проекта) для книг без прежней пары ru | ko / ru | kk. Проверки: русского текста нет там, где русского
// нет в книге; пустых разделов нет; год и имена рассказа не потеряны; буквы языка не превратились в пустые квадраты.
// ТР4 (#1547): сюда же влиты проверки турецкого из book-tr.test.ts (ТР3): наборы с tr — в общей матрице BOOK_SETS,
// пары tr | ko и uk | tr — TR_EXTRA_SETS; свои турецкие проверки (буквы ç ğ ı İ ö ş ü, «не как по-английски») — ниже.
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { BLOCKS } from "@/content/questions/blocks";
import { chapterPieces, type ChapterText } from "@/lib/book/chapters";
import { blockTitle, chapterLabel, OTHER_TITLE, STORY_TITLE } from "@/lib/book/display";
import { mergedTitle, profileFor } from "@/lib/book/assemble/edition";
import { BEHEST_TITLES } from "@/lib/book/level/behest";
import { KIN_LEAD, KIN_TITLE } from "@/lib/book/level/kin";
import { RECIPE_LABELS, RECIPE_TITLE, RECIPES_TITLE } from "@/lib/book/level/recipe";
import { WORDS_TITLE } from "@/lib/book/level/words";
import { ANY_PDF_TEXT, composeAnyBook, type AnySectionInput } from "@/lib/book/pdf/any";
import { DEMO_BOOK } from "@/lib/book/pdf/demo";
import { renderBook } from "@/lib/book/pdf/render";
import type { BookLang } from "@/lib/types";
import { BOOK_SETS, ISSUES, SAMPLES, STORY_LANGS, TR_EXTRA_SETS, TR_LETTERS, bookLabel, looksRussian, scriptFits, type StoryLang } from "./dims";

const LANGS = STORY_LANGS as readonly BookLang[];
const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-18T00:00:00Z");
const TITLES: Record<BookLang, string> = { ru: "Дом у реки", kk: "Өзен жағасындағы үй", ko: "강가의 집", en: "The House by the River", uk: "Хата біля річки", tr: "Nehir kenarındaki ev" };

const text = (lang: BookLang): ChapterText => ({ lang, title: TITLES[lang], epigraph: null, pieces: chapterPieces({ text: SAMPLES[lang as StoryLang].text, captions: [] }) });
const section = (langs: readonly BookLang[]): AnySectionInput => ({
  block: "roots",
  texts: Object.fromEntries(langs.map((l) => [l, text(l)])),
  storyOrder: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id),
  voiceUrl: voiceUrl("roots"),
});
const input = (langs: readonly BookLang[]) => ({ ...DEMO_BOOK, voiceUrl, builtAt, any: { langs: [...langs], sections: [section(langs)] } });

function pdfText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText());
  return out.join(" ").replace(/\s+/g, "");
}
const squeeze = (s: string) => s.replace(/\s+/g, "");

/** Книги, которые идут новой моделью PDF (прежние ru; ru|ko; ru|kk — прежним документом, их сторожат свои тесты). ТР4: + tr | ko, uk | tr. */
const ANY_SETS = [...BOOK_SETS, ...TR_EXTRA_SETS].filter((l) => !(l[0] === "ru" && (l.length === 1 || l[1] === "ko" || l[1] === "kk")));
/** Латинская письменность: подписи en / tr проверяем ещё и по буквам (ko — хангыль). */
const LATIN_OR_KO = (lang: string) => lang === "ko" || lang === "en" || lang === "tr";

describe("подписи книги на шести языках: названия глав, вставки уровня книги, подписи PDF", () => {
  it.each(LANGS)("%s: «Глава N», названия восьми глав, «Другие рассказы», «Рассказ» — есть и не по-русски", (lang) => {
    const lines = [chapterLabel(3, lang), OTHER_TITLE[lang], STORY_TITLE[lang], ...BLOCKS.map((b) => blockTitle(b.id, lang))];
    for (const l of lines) {
      expect(l.trim(), "пустая подпись").not.toBe("");
      expect(looksRussian(l, lang), l).toBe(false);
      if (LATIN_OR_KO(lang)) expect(scriptFits(l, lang), l).toBe(true);
    }
    if (lang !== "ru") for (const b of BLOCKS) expect(blockTitle(b.id, lang), `глава ${b.id} названа по-русски`).not.toBe(blockTitle(b.id, "ru"));
    // ТР3: турецкие названия глав — свои, а не английские
    if (lang === "tr") for (const b of BLOCKS) expect(blockTitle(b.id, lang), `глава ${b.id} названа по-английски`).not.toBe(blockTitle(b.id, "en"));
  });

  it.each(LANGS)("%s: «Слова нашей семьи» (обе вставки), «Наказ внукам», «Рецепт(ы)», подписи карточки рецепта, подписи PDF", (lang) => {
    const lines = [KIN_TITLE[lang], KIN_LEAD[lang], WORDS_TITLE[lang], BEHEST_TITLES[lang], RECIPE_TITLE[lang], RECIPES_TITLE[lang], ...Object.values(RECIPE_LABELS[lang]), ...Object.values(ANY_PDF_TEXT[lang])];
    for (const l of lines) {
      expect(l?.trim(), "пустая подпись").toBeTruthy();
      expect(looksRussian(l, lang), l).toBe(false);
      if (LATIN_OR_KO(lang)) expect(scriptFits(l, lang), l).toBe(true);
    }
    if (lang !== "ru") expect([WORDS_TITLE[lang], BEHEST_TITLES[lang], RECIPES_TITLE[lang]]).not.toEqual([WORDS_TITLE.ru, BEHEST_TITLES.ru, RECIPES_TITLE.ru]);
  });

  // ТР3 → ТР4: турецкие подписи — не латиница «как по-английски»: свои слова и свои буквы
  it("tr: вставки уровня книги — не английские; в подписях PDF есть турецкие буквы (ç ğ ı İ ö ş ü)", () => {
    expect([KIN_TITLE.tr, WORDS_TITLE.tr, BEHEST_TITLES.tr, RECIPES_TITLE.tr]).not.toEqual([KIN_TITLE.en, WORDS_TITLE.en, BEHEST_TITLES.en, RECIPES_TITLE.en]);
    expect(Object.values(ANY_PDF_TEXT.tr).join(" ")).toMatch(TR_LETTERS);
  });

  it.each(LANGS.filter((l) => l !== "ru"))("%s: версии книги — названия версий и объединённых глав Короткой не по-русски (en / tr / ko — своей письменностью)", (lang) => {
    const short = profileFor("short");
    const lines = [...(["childhood", "work", "hardship"] as const).map((b) => mergedTitle(short, b, lang)!), ...Object.values(EDITION_PROFILES).map((p) => p.title[lang])];
    for (const l of lines) {
      expect(l?.trim(), "пустая подпись").toBeTruthy();
      expect(looksRussian(l, lang), l).toBe(false);
      if (LATIN_OR_KO(lang)) expect(scriptFits(l, lang), l).toBe(true);
    }
    if (lang === "tr") for (const b of ["childhood", "work", "hardship"] as const) expect(mergedTitle(short, b, "tr")).not.toBe(mergedTitle(short, b, "en"));
  });
});

describe("матрица · PDF: модель книги на любом языке — нет пустых разделов, русский только если выбран", () => {
  it.each(ANY_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name", ({ langs }) => {
    const book = composeAnyBook(input(langs));
    expect(book.main).toBe(langs[0]);
    expect(book.mode).toBe(langs.length > 1 ? "spread" : "mono");
    expect(book.chapters.length).toBeGreaterThan(0);
    for (const c of book.chapters) {
      expect(c.bodies[0]?.lang, "раздел без текста на основном языке").toBe(langs[0]);
      expect(c.bodies.map((b) => b.lang)).toEqual(langs.slice(0, c.bodies.length));
      for (const b of c.bodies) {
        expect(b.pieces.length, "пустой раздел").toBeGreaterThan(0);
        expect(looksRussian(b.heading, b.lang), b.heading).toBe(false);
        expect(looksRussian(b.label, b.lang), b.label).toBe(false);
        if (LATIN_OR_KO(b.lang)) expect(scriptFits(b.heading, b.lang), b.heading).toBe(true);
      }
    }
    const roots = book.chapters.find((c) => c.block === "roots")!;
    expect(roots.bodies.map((b) => b.lang)).toEqual(langs);
    if (!langs.includes("ru")) expect(book.chapters.flatMap((c) => c.bodies).some((b) => b.lang === "ru")).toBe(false);
  });
});

describe("матрица · PDF: настоящая сборка — буквы языка на месте, факты рассказа в тексте", () => {
  // ТР4: + tr, tr | ru, kk | tr, tr | en (были в book-tr.test.ts, ТР3)
  const RENDER: BookLang[][] = [["kk"], ["en"], ["uk"], ["ko"], ["tr"], ["kk", "en"], ["uk", "ko"], ["en", "ru"], ["tr", "ru"], ["kk", "tr"], ["tr", "en"]];
  it.each(RENDER.map((langs) => ({ langs, name: bookLabel(langs) })))(
    "книга $name: глава на каждом языке книги, год и место рассказа, оглавление на основном языке",
    async ({ langs }) => {
      const r = await renderBook(input(langs));
      const pages = pdfText(r.pdf);
      expect(r.missingKorean).toEqual([]);
      for (const l of langs) {
        expect(pages, `нет названия главы на ${l}`).toContain(squeeze(TITLES[l]));
        expect(pages, `нет места рассказа на ${l}`).toContain(squeeze(SAMPLES[l as keyof typeof SAMPLES].place));
        expect(pages).toContain(squeeze(blockTitle("roots", l)));
      }
      expect(pages).toContain("1941");
      expect(pages).toContain(squeeze(ANY_PDF_TEXT[langs[0]!].contents));
      // ТР3: турецкие буквы дошли до PDF (шрифт с латиницей Extended-A), а не стали пустыми квадратами
      if (langs.includes("tr")) expect(pages).toContain(squeeze("Babamın adı San İr'di"));
      // текста рассказа по-русски нет, если русского нет в книге
      if (!langs.includes("ru")) expect(pages).not.toContain(squeeze("Отца звали Сан Ир"));
    },
    60_000,
  );

  it(
    `книга «только kk», «только en» и «только tr»: названия продукта по-русски («Книга семьи») в PDF нет · ${ISSUES.A05}`,
    async () => {
      for (const langs of [["kk"], ["en"], ["tr"]] as BookLang[][]) {
        const pages = pdfText((await renderBook(input(langs))).pdf).toLowerCase();
        expect(pages).not.toContain("книгасемьи");
      }
    },
    60_000,
  );
});
