// Ф2 (#2113): «язык × возможность» — список «рассказ и книга работают» берётся из флагов, а чего на языке нет, того не
// предлагаем и не продаём: старт, докупка языка, «Книга вслух», сказка.
import { describe, expect, it } from "vitest";
import type { FlagName } from "@/lib/flags/registry";
import { bookChoicesV3, spokenChoicesV3, spokenOnFrom } from "@/lib/interview/start-choices";
import { audiobookOffers } from "@/lib/payments/audiobook";
import { addableLangs, langName, purchasableLang } from "@/lib/payments/langs";
import { isTranslatePair } from "@/lib/ai/types";
import { isTaleStory, type TaleStory } from "@/lib/tale/pick";
import type { BookLang } from "@/lib/types";
import { hasVoice } from "./languages";
import { LOCALES } from "./locales";
import { phrase } from "./phrases";
import { bookWorks, storyAndBookLangs, storyWorks } from "./story-and-book";

const SIX: readonly BookLang[] = ["ru", "en", "kk", "ko", "uk", "tr"];
const NEED: Readonly<Record<BookLang, readonly FlagName[]>> = {
  ru: [],
  kk: ["spoken_kk", "interview_lang_full", "lang_kk"],
  ko: ["spoken_ko", "interview_lang_full"],
  en: ["spoken_en", "interview_lang_full", "book_any_lang"],
  uk: ["spoken_uk", "interview_lang_full", "book_any_lang"],
  tr: ["spoken_tr", "interview_lang_full", "book_any_lang", "lang_tr"],
};
const only = (names: readonly FlagName[]) => (f: FlagName) => names.includes(f);
const flagsOf = (on: (f: FlagName) => boolean) => ({ kk: on("lang_kk"), any: on("book_any_lang"), tr: on("lang_tr") });

describe("Ф2 · рассказ и книга работают на языке", () => {
  it("флаги запуска включены — все шесть; корё мар в списке нет", () => {
    expect(new Set(storyAndBookLangs(() => true))).toEqual(new Set(SIX));
    expect(storyAndBookLangs(() => true)).not.toContain("koryo");
  });

  it("всё выключено — только русский", () => expect(storyAndBookLangs(() => false)).toEqual(["ru"]));

  it.each(SIX)("%s: хватает своих флагов, без любого из них языка в списке нет", (lang) => {
    expect(storyAndBookLangs(only(NEED[lang]))).toContain(lang);
    for (const f of NEED[lang]) expect(storyAndBookLangs((x) => x !== f), `без ${f}`).not.toContain(lang);
  });
});

describe("Ф2 · чего на языке нет, того не предлагаем и не продаём", () => {
  const all = () => true;

  it.each(SIX)("%s: включён — есть на старте, докупается, звучит и переводится в сказку", (lang) => {
    expect(spokenChoicesV3(spokenOnFrom(all)).map((c) => c.id)).toContain(lang);
    expect(bookChoicesV3(true, true, true).map((c) => c.id)).toContain(lang);
    const other: BookLang = lang === "ru" ? "kk" : "ru";
    expect(addableLangs([other], flagsOf(all))).toContain(lang);
    expect(hasVoice(lang)).toBe(true);
    if (lang !== "ru") expect(isTranslatePair("ru", lang)).toBe(true);
    const rights = { main: other, extra: {} } as unknown as Parameters<typeof audiobookOffers>[0]["rights"];
    expect(audiobookOffers({ bookLangs: [other, lang], rights, narrated: [], prices: { base: 1, lang: 1, redo: 1 } })).toContainEqual({ kind: "lang", lang, state: "buy", priceKzt: 1 });
  });

  it.each(SIX.filter((l) => l !== "ru"))("%s: рассказ закрыт — варианта на старте нет; книга закрыта — языка нет ни в выборе, ни в продаже", (lang) => {
    const noStory = (f: FlagName) => f !== `spoken_${lang}`;
    expect(storyWorks(lang, noStory)).toBe(false);
    expect(spokenChoicesV3(spokenOnFrom(noStory)).map((c) => c.id)).not.toContain(lang);
    for (const f of NEED[lang].filter((x) => ["lang_kk", "book_any_lang", "lang_tr"].includes(x))) {
      const on = (x: FlagName) => x !== f;
      const flags = flagsOf(on);
      expect(bookWorks(lang, on), f).toBe(false);
      expect(purchasableLang(lang, flags), f).toBe(false);
      expect(addableLangs(["ru"], flags), f).not.toContain(lang);
      expect(bookChoicesV3(flags.kk, flags.any, flags.tr).flatMap((c) => c.id.split(",")), f).not.toContain(lang);
    }
  });

  // #1944: купили язык — главы переводятся; рассказанное держит порог, сказка не закрывается снова
  it("сказка: глава, которую переводят на купленный язык, считается рассказанной", () => {
    const s = { id: "1", block: "roots", status: "translating", parent_story_id: null, text_ru: "Текст", title: null, sort_order: null, created_at: "" } as TaleStory;
    expect(isTaleStory(s)).toBe(true);
    expect(isTaleStory({ ...s, text_ru: null })).toBe(false);
    expect(isTaleStory({ ...s, status: "editing" })).toBe(false);
  });

  // Ф2: на экране «Тариф и покупки» в турецком интерфейсе стояло «турецкий»
  it.each(LOCALES.filter((l) => l !== "ru"))("%s: названия всех языков и «Добавить …» — на языке интерфейса", (locale) => {
    for (const lang of SIX) {
      const name = langName(lang);
      for (const ru of [name, `Добавить ${name}`]) expect(phrase(locale, ru), `${lang}: ${ru}`).not.toBe(ru);
    }
  });
});
