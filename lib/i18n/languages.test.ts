// Д1c: реестр языков — один источник правды. Шаг 0 без изменения поведения: старые списки = значения реестра.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, expectTypeOf, it } from "vitest";
import { CULTURE_PACKS, type PackLang } from "@/content/packs";
import { BOOK_LANGS, inputSchemas } from "@/lib/ai/types";
import { isFlagName } from "@/lib/flags/registry";
import { LINE_LANGS } from "@/lib/interview/question-line";
import { BOOK_LANG_PACK, SPOKEN_CHOICES } from "@/lib/interview/start-choices";
import { BOOK_LANG_CHOICES } from "@/lib/pipeline/langs";
import type { BookLang, SpokenLang } from "@/lib/types";
import {
  canBook,
  canTell,
  culturePackOf,
  hasVoice,
  LANG_CODES,
  LANGUAGES,
  languageMatrixMarkdown,
  languagesFor,
  LAYERS,
  layerOf,
  layerStatus,
  listedLanguages,
  uiLocales,
  voiceLangs,
} from "./languages";
import { LOCALE_NAMES, LOCALES, READY_LOCALES, type Locale } from "./locales";

const ROOT = path.resolve(__dirname, "../..");

describe("реестр = старые enum (значения до Д1c)", () => {
  it("BookLang / BOOK_LANGS — ru, ko, kk + en, uk (Л2b-1: слой book ≥ beta, за флагом book_any_lang) + tr (ТР1, за lang_tr)", () => {
    expectTypeOf<BookLang>().toEqualTypeOf<"ru" | "ko" | "kk" | "en" | "uk" | "tr">();
    // порядок z.enum нигде не виден (нет сериализации схем) — сверяем набор
    expect([...BOOK_LANGS].sort()).toEqual(["en", "kk", "ko", "ru", "tr", "uk"]);
    expect(LANGUAGES.tr.layers.book.flag).toBe("lang_tr");
    expect(LANGUAGES.en.layers.book.flag).toBe("book_any_lang");
    expect(LANGUAGES.uk.layers.book.flag).toBe("book_any_lang");
    expect(listedLanguages("book")).toEqual(BOOK_LANGS);
  });

  it("SpokenLang и enum spokenLangs во входе transcribe — ru, kk, koryo; Л2d: en, uk; Л8d: ko; ТР1: tr (за флагами spoken_*)", () => {
    expectTypeOf<SpokenLang>().toEqualTypeOf<"ru" | "en" | "kk" | "ko" | "koryo" | "uk" | "tr">();
    expect([...listedLanguages("spoken")].sort()).toEqual(["en", "kk", "ko", "koryo", "ru", "tr", "uk"]);
    const spoken = inputSchemas.transcribe.shape.spokenLangs;
    for (const l of ["ru", "kk", "koryo", "en", "uk", "ko", "tr"]) expect(spoken.safeParse([l]).success).toBe(true);
    for (const l of ["mixed", "xx"]) expect(spoken.safeParse([l]).success).toBe(false);
  });

  it("translate from / to — те же языки книги (Л2b-1: + en, uk)", () => {
    const t = inputSchemas.translate;
    for (const l of ["ru", "ko", "kk", "en", "uk", "tr"]) expect(t.shape.to.safeParse(l).success).toBe(true);
    for (const l of ["koryo", "xx"]) expect(t.shape.to.safeParse(l).success).toBe(false);
  });

  it("LOCALES и LOCALE_NAMES — ru · en · kk · ko · uk · tr в том же порядке и с теми же подписями (переключатель)", () => {
    expectTypeOf<Locale>().toEqualTypeOf<"ru" | "en" | "kk" | "ko" | "uk" | "tr">();
    expect([...LOCALES]).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect([...READY_LOCALES]).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect(uiLocales()).toEqual(LOCALES);
    expect(LOCALE_NAMES).toEqual({ ru: "Русский", en: "English", kk: "Қазақша", ko: "한국어", uk: "Українська", tr: "Türkçe" });
    expect(Object.keys(LOCALE_NAMES)).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
  });

  it("/start: пакет второго языка книги — { ko: koryo, kk: kz, uk: ua, tr: tr } (uk — Л2b-1; tr — А5; варианты /start его не предлагают)", () => {
    expect(BOOK_LANG_PACK).toEqual({ ko: "koryo", kk: "kz", uk: "ua", tr: "tr" });
  });

  it("/start: варианты рассказа и книги — только языки из списков реестра", () => {
    const spoken = new Set<string>(listedLanguages("spoken"));
    const book = new Set<string>(listedLanguages("book"));
    for (const c of SPOKEN_CHOICES) for (const l of c.langs) expect(spoken.has(l)).toBe(true);
    for (const c of BOOK_LANG_CHOICES) for (const l of c.langs) expect(book.has(l)).toBe(true);
  });

  it("тексты банка вопросов (PackLang) и строка под вопросом — языки слоя questions", () => {
    expectTypeOf<PackLang>().toEqualTypeOf<"ru" | "ko" | "kk" | "en" | "uk" | "tr">();
    expect(languagesFor("questions")).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    for (const l of LINE_LANGS) expect(layerStatus(l, "questions")).not.toBe("off");
  });

  it("флаги в реестре — те же, что держат код (/start: kk в книге — lang_kk, рассказ по-казахски — spoken_kk)", () => {
    expect(LANGUAGES.kk.layers.book.flag).toBe("lang_kk");
    expect(LANGUAGES.kk.layers.spoken.flag).toBe("spoken_kk");
    // Л2d: рассказ и вопросы en / uk — за своими флагами; слой ua — вместе с рассказом по-украински
    expect([LANGUAGES.en.layers.spoken.flag, LANGUAGES.en.layers.questions.flag]).toEqual(["spoken_en", "spoken_en"]);
    expect([LANGUAGES.uk.layers.spoken.flag, LANGUAGES.uk.layers.questions.flag, LANGUAGES.uk.layers.culture.flag]).toEqual(["spoken_uk", "spoken_uk", "spoken_uk"]);
    // Л8d (#1201): рассказ и вопросы ko — за spoken_ko
    expect([LANGUAGES.ko.layers.spoken.flag, LANGUAGES.ko.layers.questions.flag]).toEqual(["spoken_ko", "spoken_ko"]);
    for (const l of ["en", "kk", "ko", "uk"] as const) expect(LANGUAGES[l].layers.ui.flag).toBe("i18n_v1");
  });
});

describe("реестр честен к репозиторию", () => {
  it("у каждого языка все шесть слоёв, порядок языков — ru, en, kk, ko, koryo, uk, tr", () => {
    expect(LANG_CODES).toEqual(["ru", "en", "kk", "ko", "koryo", "uk", "tr"]);
    for (const c of LANG_CODES) expect(Object.keys(LANGUAGES[c].layers).sort()).toEqual([...LAYERS].sort());
  });

  it("файлы-артефакты слоёв есть в репозитории", () => {
    const missing = LANG_CODES.flatMap((c) =>
      LAYERS.flatMap((l) => layerOf(c, l).files.filter((f) => !existsSync(path.join(ROOT, f))).map((f) => `${c}.${l}: ${f}`)),
    );
    expect(missing).toEqual([]);
  });

  it("слой on или beta — с артефактами; флаги — из lib/flags/registry", () => {
    for (const c of LANG_CODES)
      for (const l of LAYERS) {
        const x = layerOf(c, l);
        if (x.status !== "off") expect(x.files.length, `${c}.${l}`).toBeGreaterThan(0);
        if (x.flag) expect(isFlagName(x.flag), `${c}.${l}`).toBe(true);
      }
  });

  it("пакеты слоя culture — есть в content/packs", () => {
    for (const c of LANG_CODES) {
      const pack = culturePackOf(c);
      if (pack) expect(pack === "general" || pack in CULTURE_PACKS, `${c}: ${pack}`).toBe(true);
    }
  });

  it("словарь интерфейса есть у каждого языка из переключателя", () => {
    for (const l of uiLocales()) expect(existsSync(path.join(ROOT, `lib/i18n/dict/${l}.ts`))).toBe(true);
  });
});

describe("функции реестра", () => {
  it("canTell / canBook", () => {
    expect(["ru", "en", "kk", "ko", "koryo", "uk", "xx"].filter((c) => canTell(c))).toEqual(["ru", "en", "kk", "ko", "koryo", "uk"]); // Л2d: en / uk, Л8d: ko — beta за флагами
    expect(["ru", "en", "kk", "ko", "koryo", "uk", "tr", "xx"].filter((c) => canBook(c))).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect(canBook("kk", "on")).toBe(false);
    expect(canBook("ko", "on")).toBe(true);
    expect(canTell("kk", "on")).toBe(false);
  });

  it("languagesFor: без статуса — всё, что не off; по статусу — для таблицы «есть / скоро / готовим»", () => {
    expect(languagesFor("ui")).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect(languagesFor("ui", "on")).toEqual(["ru"]);
    expect(languagesFor("ui", "beta")).toEqual(["en", "kk", "ko", "uk", "tr"]);
    expect(languagesFor("book", ["on"])).toEqual(["ru", "ko"]);
    expect(languagesFor("book", "off")).toEqual(["koryo"]);
  });

  it("uk — интерфейс beta (Л1b), книга beta (Л2b-1), рассказ, вопросы и культура beta (Л2d); шрифты on (П3, #1203)", () => {
    for (const l of LAYERS) expect(layerStatus("uk", l)).toBe(l === "pdfFonts" ? "on" : "beta");
  });

  it("tr (ТР1, ТР2) — интерфейс, рассказ, вопросы, книга, шрифты beta за lang_tr / spoken_tr; культура — слой tr за spoken_tr (А5)", () => {
    expect(Object.fromEntries(LAYERS.map((l) => [l, layerStatus("tr", l)]))).toEqual({
      ui: "beta", spoken: "beta", questions: "beta", book: "beta", pdfFonts: "beta", culture: "beta",
    });
    expect([layerOf("tr", "ui").flag, layerOf("tr", "spoken").flag, layerOf("tr", "questions").flag, layerOf("tr", "book").flag, layerOf("tr", "culture").flag]).toEqual(["lang_tr", "spoken_tr", "spoken_tr", "lang_tr", "spoken_tr"]);
  });

  it("ТР4: голос вопросов — ru всегда; у остальных — слой «вопросы» ссылается на lib/voice/* (tr — с ТР4); корё мар и незнакомый код — нет", () => {
    expect(voiceLangs()).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect(hasVoice("ru")).toBe(true);
    expect(hasVoice("tr")).toBe(true);
    expect(hasVoice("koryo")).toBe(false);
    expect(hasVoice("xx")).toBe(false);
    for (const c of LANG_CODES) if (c !== "ru") expect(hasVoice(c), c).toBe(layerOf(c, "questions").files.some((f) => f.startsWith("lib/voice/")));
  });
});

describe("docs/LANGUAGES.md", () => {
  it("матрица в документе = реестр (обновить: вставить languageMatrixMarkdown() между маркерами)", () => {
    const doc = readFileSync(path.join(ROOT, "docs/LANGUAGES.md"), "utf8");
    const m = doc.match(/<!-- matrix:begin -->\n([\s\S]*?)\n<!-- matrix:end -->/);
    expect(m?.[1]).toBe(languageMatrixMarkdown());
  });
});
