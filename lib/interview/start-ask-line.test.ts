// А2-доп (флаг start_v3, решение Данила 20.12): лист «На каком языке рассказывать?» → «Что изменится» — строка о вопросах
// по реестру языков (lib/i18n/languages.ts): есть голос — «звучат и показываются по-<языку>», нет — «показываются текстом».
// Раньше для en, uk, ko, tr показывалось «Вопросы звучат и показываются по-русски».
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { hasVoice } from "@/lib/i18n/languages";
import { ASK_LANG_KEY, ASK_LANGS, SPOKEN_CHOICES, startAskLine, type AskLine } from "./start-choices";

const render = (locale: (typeof LOCALES)[number], a: AskLine) => {
  const t = makeT(locale);
  return "lang" in a ? t(a.key, { lang: t(ASK_LANG_KEY[a.lang]) }) : t(a.key);
};

describe("startAskLine — «Что изменится» о вопросах", () => {
  it("ru / kk / корё мар / ru,kk — прежние фразы", () => {
    expect(startAskLine("ru")).toEqual({ key: "start.v3.changes.askRu" });
    expect(startAskLine("kk")).toEqual({ key: "start.v3.changes.askKk" });
    expect(startAskLine("ru,koryo")).toEqual({ key: "start.v3.changes.askKoryo" });
    expect(startAskLine("ru,kk")).toEqual({ key: "start.v3.changes.askRuKk" });
  });

  it("en, uk, ko, tr — по реестру: голос есть — «звучат и показываются», нет — «текстом»", () => {
    for (const l of ASK_LANGS) {
      expect(startAskLine(l, () => true)).toEqual({ key: "start.v3.changes.askVoiced", lang: l });
      expect(startAskLine(l, () => false)).toEqual({ key: "start.v3.changes.askText", lang: l });
      // по умолчанию — сам реестр
      expect(startAskLine(l).key).toBe(hasVoice(l) ? "start.v3.changes.askVoiced" : "start.v3.changes.askText");
    }
  });

  it("каждый язык рассказа целиком (кроме ru / kk) из списка /start — в ASK_LANGS: «по-русски» больше не врёт", () => {
    const whole = SPOKEN_CHOICES.filter((c) => c.langs.length === 1 && c.id !== "ru" && c.id !== "kk").map((c) => c.id);
    expect([...whole].sort()).toEqual([...ASK_LANGS].sort());
  });

  it("6 языков интерфейса: строка на языке интерфейса, с названием языка, без «по-русски» и без «{lang}»", () => {
    const RU_WORD: Record<string, RegExp> = { ru: /по-русски/, en: /Russian/, kk: /орысша/, ko: /러시아어/, uk: /російською/, tr: /Rusça/ };
    for (const locale of LOCALES) {
      for (const l of ASK_LANGS) {
        for (const voiced of [true, false]) {
          const s = render(locale, startAskLine(l, () => voiced));
          expect(s, `${locale} ${l} ${voiced}`).not.toContain("{");
          expect(s, `${locale} ${l} ${voiced}`).not.toMatch(RU_WORD[locale]!);
          expect(s, `${locale} ${l}`).toContain(makeT(locale)(ASK_LANG_KEY[l]));
        }
      }
    }
    expect(render("ru", startAskLine("en", () => true))).toBe("Вопросы звучат и показываются по-английски.");
    expect(render("ru", startAskLine("tr", () => false))).toBe("Вопросы показываются текстом по-турецки.");
    expect(render("en", startAskLine("uk", () => true))).toBe("Questions are spoken and shown in Ukrainian.");
  });
});
