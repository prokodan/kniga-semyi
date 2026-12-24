// [Л7-аудит] Матрица паритета, шаг «/start создаёт книгу»: язык рассказа × языки книги × пакет × (book_any_lang, start_v3).
// Проверяется разбор выбора семьи (parseStartChoices — его зовёт ручка создания книги) и умолчания карточки «Как будет
// устроена книга» (startDefaultsFor, флаг start_v3). Флаги языков рассказа (spoken_kk / en / uk; Л8d — spoken_ko) включены.
// ТР4 (#1547): книга с tr — ещё и lang_tr, рассказ по-турецки — spoken_tr (bookFlagsFor / spokenFlagsFor в dims.ts).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseStartChoices, spokenChoices, spokenChoicesV3, startDefaultsFor, StartChoiceError } from "@/lib/interview/start-choices";
import { questionLangOf } from "@/lib/interview/phrases/lang";
import { detectOrigin } from "@/lib/book/assemble/origin";
import { nativeStageDef } from "@/lib/i18n/languages";
import { ALL_BOOK_LANGS } from "@/lib/pipeline/langs";
import { spokenIdOf, spokenLangsOf } from "@/app/(family)/record/[token]/question-lang";
import { BOOK_SETS, ISSUES, PACKS, SAMPLES, STORY_LANGS, bookLabel, hasNewLang, hasTr, spokenFlagsFor, type Pack, type StoryLang } from "./dims";
import { run } from "./pipeline";

const SPOKEN_ON = { kk: true, en: true, uk: true, ko: true, tr: true };
/** id варианта «На каком языке рассказывает?» (Л8d: «По-корейски» — за spoken_ko) */
const SPOKEN_ID: Record<StoryLang, string> = { ru: "ru", kk: "kk", en: "en", uk: "uk", ko: "ko", tr: "tr" };
const packsIn = (pack: Pack) => (pack === "general" ? [] : [pack]);
const told = STORY_LANGS;

describe("матрица · /start: book_any_lang включён — книга создаётся ровно с выбранными языками", () => {
  for (const lang of told) {
    for (const langs of BOOK_SETS) {
      it.each(PACKS)(`рассказ ${lang}, книга ${bookLabel(langs)}, пакет %s`, (pack) => {
        const choice = { packs: packsIn(pack), spoken: SPOKEN_ID[lang], book: langs.join(",") };
        // ТР4 (#1547): книга с турецким — с lang_tr (вместе с book_any_lang), рассказ по-турецки — со spoken_tr
        const r = parseStartChoices(choice, true, spokenFlagsFor(lang, pack), true, hasTr(langs));
        expect(r.book_langs).toEqual(langs);
        // без lang_tr книгу с турецким не создать — понятная ошибка, а не молчаливая замена языков; без spoken_tr — рассказ tr
        if (hasTr(langs)) expect(() => parseStartChoices(choice, true, spokenFlagsFor(lang, pack), true, false)).toThrow(StartChoiceError);
        if (lang === "tr") expect(() => parseStartChoices(choice, true, { ...spokenFlagsFor(lang, pack), tr: false }, true, hasTr(langs))).toThrow(StartChoiceError);
        expect(r.spoken_langs).toEqual([lang]);
        expect(r.culture_packs[0]).toBe("general");
        // А5 (Данил 24.12): язык рассказа и традиции — разные выборы: записано ровно то, что выбрали
        expect(r.culture_packs).toEqual(pack === "general" ? ["general"] : ["general", pack]);
        // язык вопросов интервью — язык рассказа
        expect(questionLangOf(r.spoken_langs)).toBe(lang);
      });
    }
  }
});

describe("матрица · /start: book_any_lang выключен — только прежние три варианта книги", () => {
  const LEGACY = ["ru", "ru,ko", "ru,kk"];
  for (const langs of BOOK_SETS) {
    const id = langs.join(",");
    it.each(told)(`книга ${bookLabel(langs)}, рассказ %s: ${LEGACY.includes(id) ? "создаётся" : "отказ с понятной ошибкой, а не молчаливая замена языков"}`, (lang) => {
      // ТР4: lang_tr без book_any_lang турецкий не открывает
      const make = () => parseStartChoices({ packs: [], spoken: SPOKEN_ID[lang], book: id }, true, spokenFlagsFor(lang), false, hasTr(langs));
      if (LEGACY.includes(id)) expect(make().book_langs).toEqual(langs);
      else expect(make).toThrow(StartChoiceError);
    });
  }

  it("языки рассказа за флагами: без spoken_kk / spoken_en / spoken_uk / spoken_ko / spoken_tr вариант не принимается", () => {
    for (const lang of ["kk", "en", "uk", "ko", "tr"] as const) {
      expect(() => parseStartChoices({ packs: [], spoken: lang, book: "ru" }, true, false, false)).toThrow(StartChoiceError);
    }
    // Л8d: spoken_ko выключен при остальных включённых — «По-корейски» не принимается
    expect(() => parseStartChoices({ packs: [], spoken: "ko", book: "ru" }, true, { kk: true, en: true, uk: true }, false)).toThrow(StartChoiceError);
    // ТР4: spoken_tr выключен при остальных включённых — «Türkçe» не принимается
    expect(() => parseStartChoices({ packs: [], spoken: "tr", book: "ru" }, true, { kk: true, en: true, uk: true, ko: true, tr: false }, false)).toThrow(StartChoiceError);
  });

  it("книга с en / uk / tr без book_any_lang недоступна на любом пакете (tr — и с lang_tr)", () => {
    for (const langs of BOOK_SETS.filter(hasNewLang)) {
      for (const pack of PACKS) {
        for (const trOn of [false, true]) {
          expect(() => parseStartChoices({ packs: packsIn(pack), spoken: "ru", book: langs.join(",") }, true, SPOKEN_ON, false, trOn)).toThrow(StartChoiceError);
        }
      }
    }
  });
});

describe("матрица · /start: рассказ по-корейски (Л8d, решение Данила 18.12, #1201 — за spoken_ko)", () => {
  const OFF_KO = { kk: true, en: true, uk: true };
  it("без spoken_ko варианта «По-корейски» на /start и в листе «Вопросы» нет — как раньше", () => {
    expect(spokenChoicesV3(OFF_KO).map((c) => c.id)).toEqual(["ru,koryo", "ru", "ru,kk", "kk", "en", "uk"]);
    expect(spokenLangsOf("ko", OFF_KO)).toBeNull();
    // движок, как и раньше: рассказ целиком на корё мар → вопросы по-корейски; ru + корё мар → по-русски
    expect(questionLangOf(["koryo"])).toBe("ko");
    expect(questionLangOf(["ru", "koryo"])).toBe("ru");
  });
  it("со spoken_ko — вариант на /start и в листе «Вопросы»; пакет традиций не добавляется; вопросы по-корейски", () => {
    expect(spokenChoicesV3({ ...SPOKEN_ON, tr: false }).map((c) => c.id)).toEqual(["ru,koryo", "ru", "ru,kk", "kk", "en", "uk", "ko"]);
    expect(spokenLangsOf("ko", SPOKEN_ON)).toEqual(["ko"]);
    expect(spokenIdOf(["ko"])).toBe("ko");
    const r = parseStartChoices({ packs: [], spoken: "ko", book: "ko,ru" }, true, SPOKEN_ON, true);
    expect(r).toMatchObject({ culture_packs: ["general"], spoken_langs: ["ko"], book_langs: ["ko", "ru"] });
    expect(questionLangOf(r.spoken_langs)).toBe("ko");
    // прежняя форма /start (без start_v3): вариант уместен только корё-сарам, как «ru,koryo» (e2e start-v2: казахской — без корейского)
    expect(spokenChoices(["general", "kz"], SPOKEN_ON).map((c) => c.id)).not.toContain("ko");
    expect(spokenChoices(["general", "koryo"], SPOKEN_ON).map((c) => c.id)).toContain("ko");
  });
  it("рассказ по-корейски проходит весь путь: оригинал — корейский (и короткий ответ тоже), перевод — на остальные языки книги", async () => {
    expect(detectOrigin([{ answers: [SAMPLES.ko.text] }], { spokenLangs: ["ko"], known: ALL_BOOK_LANGS })).toBe("ko");
    expect(detectOrigin([{ answers: ["아버지는 작업반장이었어요."] }], { spokenLangs: ["ko"], known: ALL_BOOK_LANGS })).toBe("ko");
    const r = await run({ told: "ko", langs: ["ko", "ru"], any: true, spoken: ["ko"] });
    expect(r.status).toBe("ready");
    expect(r.original).toBe("ko");
    expect(r.translatedTo).toEqual(["ru"]);
  });
  it("лестница book_native у ko — как у en / uk: ниже on (по умолчанию off) — через русский", async () => {
    for (const lang of ["ko", "en", "uk"] as const) {
      const r = await run({ told: lang, langs: [lang, "ru"], any: true, stages: {}, spoken: [lang] });
      expect(r.original, lang).toBe("ru");
      expect(r.calls.filter((c) => c.step === "edit").map((c) => c.lang), lang).toEqual(["ru"]);
    }
  });
});

describe("матрица · /start: рассказ по-турецки (ТР2, решение Данила 19.12, #1540 — за spoken_tr)", () => {
  const OFF_TR = { kk: true, en: true, uk: true, ko: true, tr: false };
  it("без spoken_tr варианта «Türkçe» на /start и в листе «Вопросы» нет — как раньше", () => {
    expect(spokenChoicesV3(OFF_TR).map((c) => c.id)).not.toContain("tr");
    expect(spokenLangsOf("tr", OFF_TR)).toBeNull();
  });
  it("со spoken_tr — вариант на /start и в листе «Вопросы»; пакет традиций не добавляется; вопросы по-турецки", () => {
    expect(spokenChoicesV3(SPOKEN_ON).map((c) => c.id)).toEqual(["ru,koryo", "ru", "ru,kk", "kk", "en", "uk", "ko", "tr"]);
    expect(spokenLangsOf("tr", SPOKEN_ON)).toEqual(["tr"]);
    expect(spokenIdOf(["tr"])).toBe("tr");
    const r = parseStartChoices({ packs: [], spoken: "tr", book: "tr,ru" }, true, SPOKEN_ON, true, true);
    expect(r).toMatchObject({ culture_packs: ["general"], spoken_langs: ["tr"], book_langs: ["tr", "ru"] });
    expect(questionLangOf(r.spoken_langs)).toBe("tr");
  });
  it("рассказ по-турецки проходит весь путь: язык слов — турецкий; оригинал — турецкий, когда лестница tr на on (до ТР3 — через русский)", async () => {
    expect(detectOrigin([{ answers: [SAMPLES.tr.text] }], { spokenLangs: ["tr"], known: ALL_BOOK_LANGS })).toBe("tr");
    const native = nativeStageDef("tr").ceiling === "on";
    const r = await run({ told: "tr", langs: ["tr", "ru"], any: true, spoken: ["tr"] });
    expect(r.status).toBe("ready");
    expect(r.original).toBe(native ? "tr" : "ru");
    expect(r.translatedTo).toEqual([native ? "ru" : "tr"]);
    expect(r.textIn("tr")).toBeTruthy();
  });
});

describe("start_v3: умолчания карточки «Как будет устроена книга» (решения Данила 18.12, #1288)", () => {
  const opts = { kkOn: true, spokenKkOn: SPOKEN_ON };
  const any = { ...opts, anyOn: true };
  it("ссылка АКНЦ (?pack=koryo) — ru + корё мар, книга ru | ko, как в проде (с book_any_lang и без)", () => {
    for (const o of [opts, any]) expect(startDefaultsFor({ packs: ["koryo"], locale: "ru", country: "KZ" }, o)).toMatchObject({ packs: ["koryo"], spoken: "ru,koryo", book: "ru,ko" });
  });
  it("без book_any_lang — прежние умолчания: kk (KZ) → kk, «ru,kk»; uk → uk, «ru»; en / ko → ru, «ru»", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, opts)).toMatchObject({ packs: ["kz"], spoken: "kk", book: "ru,kk" });
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, opts)).toMatchObject({ packs: ["ua"], spoken: "uk", book: "ru" });
    for (const locale of ["en", "ko"]) expect(startDefaultsFor({ packs: [], locale, country: "US" }, opts)).toMatchObject({ spoken: "ru", book: "ru" });
  });
  it("с book_any_lang: kk (KZ) → рассказ kk, книга «kk,ru»; uk → рассказ uk, книга «uk»", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, any)).toMatchObject({ packs: ["kz"], spoken: "kk", book: "kk,ru" });
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, any)).toMatchObject({ packs: ["ua"], spoken: "uk", book: "uk" });
  });
  it("с book_any_lang: en → рассказ ru, книга «en,ru»; ko → рассказ ru, книга «ko,ru» (и со spoken_ko рассказ по умолчанию русский)", () => {
    expect(startDefaultsFor({ packs: [], locale: "en", country: "US" }, any)).toMatchObject({ spoken: "ru", book: "en,ru" });
    expect(startDefaultsFor({ packs: [], locale: "ko", country: "KR" }, any)).toMatchObject({ spoken: "ru", book: "ko,ru" });
  });
  it("с book_any_lang остальное — как было: интерфейс ru (KZ) — «ru» и подсказка; ?pack=kz на русском — «ru,kk»", () => {
    expect(startDefaultsFor({ packs: [], locale: "ru", country: "KZ" }, any)).toMatchObject({ spoken: "ru", book: "ru", suggestKz: true });
    expect(startDefaultsFor({ packs: ["kz"], locale: "ru", country: "KZ" }, any)).toMatchObject({ spoken: "ru", book: "ru,kk" });
  });
  it("только языки, которые разрешают реестр и флаги: kk без lang_kk — книга «ru», без spoken_kk — «по-русски, с казахскими словами»", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, { kkOn: false, spokenKkOn: false, anyOn: true })).toMatchObject({ spoken: "ru,kk", book: "ru" });
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, { kkOn: true, spokenKkOn: { kk: true }, anyOn: true })).toMatchObject({ spoken: "ru", book: "uk" });
  });
  it("умолчание — всегда вариант разбора /start: книга создаётся ровно с ним", () => {
    // ТР4: и турецкий интерфейс (с lang_tr) — умолчание разбирается ровно так же
    for (const locale of ["kk", "uk", "en", "ko", "ru", "tr"]) {
      const d = startDefaultsFor({ packs: [], locale, country: locale === "kk" ? "KZ" : "US" }, { ...any, trOn: true });
      expect(parseStartChoices({ packs: d.packs, spoken: d.spoken, book: d.book }, true, SPOKEN_ON, true, true).book_langs.join(",")).toBe(d.book);
    }
  });
});

describe("смена языка на лету и /start дают одно и то же состояние семьи", () => {
  it("/start «По-украински» традиции не добавляет (А5: язык рассказа и традиции — разные выборы)", () => {
    expect(parseStartChoices({ packs: ["koryo"], spoken: "uk", book: "ru" }, true, SPOKEN_ON, false).culture_packs).toEqual(["general", "koryo"]);
  });
  // Л8d (решение Данила 18.12): смена языка на лету пакет традиций НЕ меняет — находка A-18 закрыта решением, а не кодом
  it(`лист «Вопросы: Українська» (lang_live) пакет традиций не трогает — меняется только язык рассказа · ${ISSUES.A18}`, () => {
    // действие setQuestionLangAction пишет только storytellers.spoken_langs — пакеты семьи не трогает
    const src = readFileSync(path.join(process.cwd(), "app/(family)/record/[token]/lang-actions.ts"), "utf8");
    const code = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/culture_packs|setPacks|normalizePacks|setCulturePacks/);
    expect(code).toMatch(/setSpokenLangs|spoken_langs = langs/);
  });
});

// ТР1 (#1528): турецкий интерфейс на /start — книга турецкая, только с book_any_lang и lang_tr; без флага — как раньше
describe("ТР1 · /start на турецком интерфейсе", () => {
  const any = { kkOn: true, spokenKkOn: SPOKEN_ON, anyOn: true };
  it("с book_any_lang и lang_tr: интерфейс tr → книга «tr», рассказ по-русски (рассказ tr — spoken_tr, ТР2)", () => {
    expect(startDefaultsFor({ packs: [], locale: "tr", country: "TR" }, { ...any, trOn: true })).toMatchObject({ spoken: "ru", book: "tr", suggestKz: false });
  });
  it("без lang_tr или без book_any_lang — книга «ru», как раньше", () => {
    expect(startDefaultsFor({ packs: [], locale: "tr", country: "TR" }, any)).toMatchObject({ spoken: "ru", book: "ru" });
    expect(startDefaultsFor({ packs: [], locale: "tr", country: "TR" }, { kkOn: true, spokenKkOn: SPOKEN_ON, trOn: true })).toMatchObject({ book: "ru" });
  });
  it("умолчание tr — вариант разбора /start: книга создаётся ровно с ним; без lang_tr «tr» не принимается", () => {
    const d = startDefaultsFor({ packs: [], locale: "tr", country: "TR" }, { ...any, trOn: true });
    expect(parseStartChoices({ packs: d.packs, spoken: d.spoken, book: d.book }, true, SPOKEN_ON, true, true).book_langs.join(",")).toBe("tr");
    expect(() => parseStartChoices({ packs: [], spoken: "ru", book: "tr" }, true, SPOKEN_ON, true, false)).toThrow(StartChoiceError);
  });
});
