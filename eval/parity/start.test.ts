// [Л7-аудит] Матрица паритета, шаг «/start создаёт книгу»: язык рассказа × языки книги × пакет × (book_any_lang, start_v3).
// Проверяется разбор выбора семьи (parseStartChoices — его зовёт ручка создания книги) и умолчания карточки «Как будет
// устроена книга» (startDefaultsFor, флаг start_v3). Флаги языков рассказа (spoken_kk / en / uk) включены.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseStartChoices, spokenChoicesV3, startDefaultsFor, StartChoiceError } from "@/lib/interview/start-choices";
import { questionLangOf } from "@/lib/interview/phrases/lang";
import { BOOK_SETS, ISSUES, PACKS, STORY_LANGS, bookLabel, hasNewLang, type Pack, type StoryLang } from "./dims";

const SPOKEN_ON = { kk: true, en: true, uk: true };
/** id варианта «На каком языке рассказывает?»: корейского среди вариантов нет (слой spoken у ko — off) */
const SPOKEN_ID: Record<Exclude<StoryLang, "ko">, string> = { ru: "ru", kk: "kk", en: "en", uk: "uk" };
const packsIn = (pack: Pack) => (pack === "general" ? [] : [pack]);
const told = STORY_LANGS.filter((l): l is Exclude<StoryLang, "ko"> => l !== "ko");

describe("матрица · /start: book_any_lang включён — книга создаётся ровно с выбранными языками", () => {
  for (const lang of told) {
    for (const langs of BOOK_SETS) {
      it.each(PACKS)(`рассказ ${lang}, книга ${bookLabel(langs)}, пакет %s`, (pack) => {
        const r = parseStartChoices({ packs: packsIn(pack), spoken: SPOKEN_ID[lang], book: langs.join(",") }, true, SPOKEN_ON, true);
        expect(r.book_langs).toEqual(langs);
        expect(r.spoken_langs).toEqual([lang]);
        expect(r.culture_packs[0]).toBe("general");
        if (pack !== "general") expect(r.culture_packs).toContain(pack);
        // решение Данила 16.12: рассказ по-украински — вместе с пакетом ua
        if (lang === "uk") expect(r.culture_packs).toContain("ua");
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
      const make = () => parseStartChoices({ packs: [], spoken: SPOKEN_ID[lang], book: id }, true, SPOKEN_ON, false);
      if (LEGACY.includes(id)) expect(make().book_langs).toEqual(langs);
      else expect(make).toThrow(StartChoiceError);
    });
  }

  it("языки рассказа за флагами: без spoken_kk / spoken_en / spoken_uk вариант не принимается", () => {
    for (const lang of ["kk", "en", "uk"] as const) {
      expect(() => parseStartChoices({ packs: [], spoken: lang, book: "ru" }, true, false, false)).toThrow(StartChoiceError);
    }
  });

  it("книга с en / uk без флага недоступна на любом пакете", () => {
    for (const langs of BOOK_SETS.filter(hasNewLang)) {
      for (const pack of PACKS) {
        expect(() => parseStartChoices({ packs: packsIn(pack), spoken: "ru", book: langs.join(",") }, true, SPOKEN_ON, false)).toThrow(StartChoiceError);
      }
    }
  });
});

describe("матрица · /start: рассказ по-корейски", () => {
  it("варианта «По-корейски» на /start и в листе «Вопросы» нет (слой spoken у ko — off, решение — #1201)", () => {
    const ids = spokenChoicesV3(SPOKEN_ON).map((c) => c.id);
    expect(ids).toEqual(["ru,koryo", "ru", "ru,kk", "kk", "en", "uk"]);
    // движок при этом умеет: рассказ целиком на корё мар (spoken_langs = ["koryo"]) → вопросы по-корейски
    expect(questionLangOf(["koryo"])).toBe("ko");
    expect(questionLangOf(["ru", "koryo"])).toBe("ru");
  });
  it.todo("рассказ по-корейски выбирается на /start и проходит весь путь — решение Данила в #1201 (нужен ли язык рассказа ko)");
});

describe("start_v3: умолчания карточки «Как будет устроена книга» — зафиксировано как есть (решения — отчёт, раздел «Решения продукта»)", () => {
  const opts = { kkOn: true, spokenKkOn: SPOKEN_ON };
  it("ссылка АКНЦ (?pack=koryo) — ru + корё мар, книга ru | ko, как в проде", () => {
    expect(startDefaultsFor({ packs: ["koryo"], locale: "ru", country: "KZ" }, opts)).toMatchObject({ packs: ["koryo"], spoken: "ru,koryo", book: "ru,ko" });
  });
  it("Казахстан, интерфейс kk — рассказ по-казахски, книга «ru,kk» (русский основным: порядок kk первым — #1288 п. 2)", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, opts)).toMatchObject({ packs: ["kz"], spoken: "kk", book: "ru,kk" });
  });
  it("интерфейс uk — рассказ по-украински, а книга по умолчанию только русская (украинского в книге нет)", () => {
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, opts)).toMatchObject({ packs: ["ua"], spoken: "uk", book: "ru" });
  });
  it("интерфейс en / ko — рассказ и книга по умолчанию русские", () => {
    for (const locale of ["en", "ko"]) expect(startDefaultsFor({ packs: [], locale, country: "US" }, opts)).toMatchObject({ spoken: "ru", book: "ru" });
  });
  it("умолчания не зависят от book_any_lang: startDefaultsFor флага не получает (варианты книги — прежние три)", () => {
    const src = readFileSync(path.join(process.cwd(), "lib/interview/start-choices.ts"), "utf8");
    const fn = src.slice(src.indexOf("export function startDefaultsFor"));
    expect(fn.slice(0, fn.indexOf("\n}\n"))).toContain("bookChoicesV3(opts.kkOn)");
  });
});

describe("смена языка на лету и /start дают одно и то же состояние семьи", () => {
  it("/start «По-украински» добавляет пакет ua", () => {
    expect(parseStartChoices({ packs: ["koryo"], spoken: "uk", book: "ru" }, true, SPOKEN_ON, false).culture_packs).toEqual(expect.arrayContaining(["koryo", "ua"]));
  });
  it.fails(`лист «Вопросы: Українська» (lang_live) тоже добавляет пакет ua · ${ISSUES.A18}`, () => {
    // действие setQuestionLangAction пишет только storytellers.spoken_langs — пакеты семьи не трогает
    const src = readFileSync(path.join(process.cwd(), "app/(family)/record/[token]/lang-actions.ts"), "utf8");
    expect(src).toMatch(/culture_packs|setPacks|normalizePacks/);
  });
});
