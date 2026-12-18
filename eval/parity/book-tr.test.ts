// [ТР3] Матрица паритета, шаги «уровень книги», «PDF» и «история» для шестого языка — турецкого (tr, флаг lang_tr).
// Те же проверки, что book.test.ts и story.test.ts делают для kk / ko / en / uk: подписи книги не по-русски и латиницей,
// модель книги без пустых разделов, настоящая сборка PDF (буквы ç ğ ı İ ö ş ü на месте), конвейер истории переводит
// на турецкий ровно один раз и не теряет год. Общие измерения dims.ts (язык рассказа, интервью, /start, цена) tr
// пока не содержат: рассказ на турецком — ТР2, общая матрица — ТР4 (хвост в PR ТР3).
import * as mupdf from "mupdf";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { BLOCKS } from "@/content/questions/blocks";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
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
import { createPipeline } from "@/lib/pipeline/engine";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import type { NativeStoryCtx } from "@/lib/pipeline/native";
import { MemoryPipelineRepo } from "@/lib/pipeline/repo";
import type { BookLang } from "@/lib/types";
import { SAMPLES, bookLabel, looksRussian, spokenOf, type StoryLang } from "./dims";
import { ALL_ON, story } from "./pipeline";

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {}));

/** Тот же рассказ образцов dims.ts — по-турецки: год, место и имя отца те же. */
const TR_SAMPLE = {
  text: "1941'de Uştobe'de doğdum. Babamın adı San İr'di, kolhozda ekip başıydı, annem okulda çocuklara ders verirdi. Büyük bir evde hep birlikte yaşardık.",
  year: "1941",
  place: "Uştobe",
  father: "San İr",
};
const sampleOf = (l: BookLang) => (l === "tr" ? TR_SAMPLE : SAMPLES[l as StoryLang]);

/** Наборы книги с турецким: моно, с русским в обе стороны, пары без русского. */
const TR_SETS: readonly (readonly BookLang[])[] = [["tr"], ["ru", "tr"], ["tr", "ru"], ["kk", "tr"], ["tr", "en"], ["tr", "ko"], ["uk", "tr"]];

const RU_HINT = /[Ѐ-ӿ]/u;
const latinTr = (s: string) => /[a-zçğıöşüâîû]/iu.test(s) && !RU_HINT.test(s);

describe("ТР3 · подписи книги на турецком", () => {
  it("«Bölüm N», названия восьми глав, «Diğer hikâyeler», «Hikâye» — латиницей и не по-русски", () => {
    const lines = [chapterLabel(3, "tr"), OTHER_TITLE.tr, STORY_TITLE.tr, ...BLOCKS.map((b) => blockTitle(b.id, "tr"))];
    for (const l of lines) {
      expect(l.trim(), "пустая подпись").not.toBe("");
      expect(looksRussian(l, "tr"), l).toBe(false);
      expect(latinTr(l), l).toBe(true);
    }
    for (const b of BLOCKS) {
      expect(blockTitle(b.id, "tr"), `глава ${b.id} названа по-английски`).not.toBe(blockTitle(b.id, "en"));
      expect(blockTitle(b.id, "tr"), `глава ${b.id} названа по-русски`).not.toBe(blockTitle(b.id, "ru"));
    }
  });

  it("«Слова нашей семьи», «Наказ», «Рецепт(ы)», карточка рецепта, подписи PDF — на турецком", () => {
    const lines = [KIN_TITLE.tr, KIN_LEAD.tr, WORDS_TITLE.tr, BEHEST_TITLES.tr, RECIPE_TITLE.tr, RECIPES_TITLE.tr, ...Object.values(RECIPE_LABELS.tr), ...Object.values(ANY_PDF_TEXT.tr)];
    for (const l of lines) {
      expect(l?.trim(), "пустая подпись").toBeTruthy();
      expect(latinTr(l), l).toBe(true);
    }
    expect([KIN_TITLE.tr, WORDS_TITLE.tr, BEHEST_TITLES.tr, RECIPES_TITLE.tr]).not.toEqual([KIN_TITLE.en, WORDS_TITLE.en, BEHEST_TITLES.en, RECIPES_TITLE.en]);
    // в турецком есть хотя бы одна своя буква — значит, подписи писали по-турецки, а не латиницей «как по-английски»
    expect(Object.values(ANY_PDF_TEXT.tr).join(" ")).toMatch(/[çğıöşüİ]/u);
  });

  it("версии книги: названия объединённых глав Короткой — на турецком", () => {
    const short = profileFor("short");
    for (const block of ["childhood", "work", "hardship"] as const) {
      const t = mergedTitle(short, block, "tr");
      expect(t && latinTr(t), String(t)).toBe(true);
      expect(t).not.toBe(mergedTitle(short, block, "en"));
    }
    expect(Object.values(EDITION_PROFILES).every((p) => latinTr(p.title.tr))).toBe(true);
  });
});

const TITLES: Partial<Record<BookLang, string>> = { ru: "Дом у реки", kk: "Өзен жағасындағы үй", ko: "강가의 집", en: "The House by the River", uk: "Хата біля річки", tr: "Nehir kenarındaki ev" };
const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-12-18T00:00:00Z");
const text = (lang: BookLang): ChapterText => ({ lang, title: TITLES[lang]!, epigraph: null, pieces: chapterPieces({ text: sampleOf(lang).text, captions: [] }) });
const section = (langs: readonly BookLang[]): AnySectionInput => ({
  block: "roots",
  texts: Object.fromEntries(langs.map((l) => [l, text(l)])),
  storyOrder: DEMO_BOOK.stories.filter((s) => s.block === "roots").map((s) => s.id),
  voiceUrl: voiceUrl("roots"),
});
const input = (langs: readonly BookLang[]) => ({ ...DEMO_BOOK, voiceUrl, builtAt, any: { langs: [...langs], sections: [section(langs)] } });
const squeeze = (s: string) => s.replace(/\s+/g, "");
function pdfText(pdf: Buffer): string {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText());
  return out.join(" ").replace(/\s+/g, "");
}

describe("ТР3 · модель книги с турецким: нет пустых разделов, русский только если выбран", () => {
  it.each(TR_SETS.map((langs) => ({ langs, name: bookLabel(langs) })))("книга $name", ({ langs }) => {
    const book = composeAnyBook(input(langs));
    expect(book.main).toBe(langs[0]);
    expect(book.mode).toBe(langs.length > 1 ? "spread" : "mono");
    for (const c of book.chapters) {
      expect(c.bodies[0]?.lang).toBe(langs[0]);
      for (const b of c.bodies) {
        expect(b.pieces.length, "пустой раздел").toBeGreaterThan(0);
        if (b.lang === "tr") expect(latinTr(b.heading), b.heading).toBe(true);
      }
    }
    if (!langs.includes("ru")) expect(book.chapters.flatMap((c) => c.bodies).some((b) => b.lang === "ru")).toBe(false);
  });
});

describe("ТР3 · PDF: настоящая сборка tr, tr | ru, kk | tr, tr | en — буквы на месте, факты рассказа в тексте", () => {
  const RENDER: BookLang[][] = [["tr"], ["tr", "ru"], ["kk", "tr"], ["tr", "en"]];
  it.each(RENDER.map((langs) => ({ langs, name: bookLabel(langs) })))(
    "книга $name: глава на каждом языке, год, место и имя отца, оглавление на основном языке",
    async ({ langs }) => {
      const r = await renderBook(input(langs));
      const pages = pdfText(r.pdf);
      expect(r.missingKorean).toEqual([]);
      for (const l of langs) {
        expect(pages, `нет названия главы на ${l}`).toContain(squeeze(TITLES[l]!));
        expect(pages, `нет места рассказа на ${l}`).toContain(squeeze(sampleOf(l).place));
        expect(pages).toContain(squeeze(blockTitle("roots", l)));
      }
      expect(pages).toContain("1941");
      expect(pages).toContain(squeeze(ANY_PDF_TEXT[langs[0]!].contents));
      // турецкие буквы дошли до PDF (шрифт с латиницей Extended-A), а не стали пустыми квадратами
      expect(pages).toContain(squeeze("Babamın adı San İr'di"));
      if (!langs.includes("ru")) expect(pages).not.toContain(squeeze("Отца звали Сан Ир"));
    },
    60_000,
  );
});

type Call = { step: AiStep; from?: string; to?: string; lang?: string };

/** Заглушка ИИ: редактор — на языке входа, переводчик — тот же рассказ на языке назначения (с турецким образцом). */
function stubAi(calls: Call[]) {
  return {
    run: (async (step: AiStep, i0: AiInput<AiStep>) => {
      if (step === "edit") {
        const i = i0 as AiInput<"edit">;
        calls.push({ step, lang: i.lang ?? "ru" });
        return { text_ru: i.transcript, title: TITLES[(i.lang ?? "ru") as BookLang] ?? "", quote: "", facts: [] } satisfies AiOutput<"edit">;
      }
      if (step === "translate") {
        const i = i0 as AiInput<"translate">;
        const to = (i.to ?? "ko") as BookLang;
        calls.push({ step, from: i.from ?? "ru", to });
        return { text_ko: sampleOf(to).text, title_ko: TITLES[to] ?? "", quote_ko: "", names: [] } as AiOutput<"translate">;
      }
      throw new Error(`шаг ${step} не ждали`);
    }) as never,
  };
}

async function runTr(told: StoryLang, langs: readonly BookLang[], trOn: boolean) {
  const calls: Call[] = [];
  const repo = new MemoryPipelineRepo();
  repo.bookLangs.set("fam-1", [...langs]);
  repo.bookAnyOn = true;
  repo.langTrOn = trOn;
  repo.add(story(SAMPLES[told].text));
  // как в проде (lib/pipeline/index.ts): языки книги — через effectiveBookLangs с флагом lang_tr семьи
  const book = effectiveBookLangs({ book_langs: [...langs] }, { kk: repo.langKkOn, any: true, tr: trOn });
  const ctx: NativeStoryCtx = { any: true, pilot: false, stages: ALL_ON, langs: book, spoken: spokenOf(told) };
  const pipeline = createPipeline({ ai: stubAi(calls), repo, native: async () => ctx });
  const r = await pipeline.processStory("s-1");
  const rows = repo.texts.get("s-1") ?? [];
  return { status: r.status, calls, textIn: (l: BookLang) => rows.find((x) => x.lang === l)?.text ?? null, translatedTo: calls.filter((c) => c.step === "translate").map((c) => c.to!) };
}

describe("ТР3 · история: рассказ на ru / kk / en / uk / ko → книга с турецким (lang_tr включён)", () => {
  const TOLD: StoryLang[] = ["ru", "kk", "en", "uk", "ko"];
  for (const told of TOLD) {
    for (const langs of TR_SETS) {
      it(`рассказ ${told}, книга ${bookLabel(langs)}: перевод на tr — один, год цел, чужих переводов нет`, async () => {
        const r = await runTr(told, langs, true);
        expect(r.status).toBe("ready");
        for (const l of langs) expect(r.textIn(l), `нет текста на ${l}`).toBeTruthy();
        expect(r.translatedTo.filter((l) => l === "tr")).toHaveLength(told === ("tr" as string) ? 0 : 1);
        expect([...r.translatedTo].sort()).toEqual(langs.filter((l) => l !== told).sort());
        for (const l of langs) expect(r.textIn(l)).toContain("1941");
        expect(r.textIn("tr")).toMatch(/[çğıöşüİ]/u);
      });
    }
  }

  it("lang_tr выключен: докупленный турецкий (третьим языком) не переводится; включён — один перевод на tr", async () => {
    // база книги с tr при откате флага остаётся как есть (как en / uk, Л8a A-10) — флаг сторожит докупленный язык (#1529)
    const off = await runTr("ru", ["ru", "kk", "tr"], false);
    expect(off.status).toBe("ready");
    expect(off.translatedTo).toEqual(["kk"]);
    expect(off.textIn("tr")).toBeNull();
    const on = await runTr("ru", ["ru", "kk", "tr"], true);
    expect([...on.translatedTo].sort()).toEqual(["kk", "tr"]);
    expect(on.textIn("tr")).toContain("1941");
  });
});
