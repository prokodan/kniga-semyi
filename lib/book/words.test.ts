// Л11b (#1465): пороги сборки и вёрстки в «русских словах» — ru байт в байт, тот же рассказ на пяти языках — один вердикт.
import { describe, expect, it } from "vitest";
import { SAMPLES, STORY_LANGS } from "@/eval/parity/dims";
import { thinChapter } from "./assemble/source";
import { isShortText, wordCount } from "./layout";
import { englishWords, fullSentenceWords, isTurkishText, ruWords, thresholdLang } from "./words";

const section = (t: string) => ({ stories: [{ answers: [t], text: t }] }) as never;

describe("Л11b · пороги в словах по языку", () => {
  it("язык порога по буквам: русская речь с казахскими словами — ru (C-06 не протекает в книгу)", () => {
    expect(thresholdLang("Апа пекла бауырсақ, а көке привозил қымыз из аула каждую пятницу летом.")).toBe("ru");
    for (const l of STORY_LANGS) expect(thresholdLang(SAMPLES[l].text), l).toBe(l === "uk" ? "ru" : l);
  });

  it("русский — коэффициент 1, порог «полной фразы» 4; корейский — 3", () => {
    expect(ruWords(29, "ru")).toBe(29);
    expect(ruWords(29, undefined)).toBe(29);
    expect(ruWords(37, "en")).toBeCloseTo(29.6);
    expect(fullSentenceWords("ko")).toBe(3);
    expect(fullSentenceWords("ru")).toBe(4);
  });

  it("thinChapter и isShortText: один вердикт на пяти языках, с языком главы и без", () => {
    for (const lang of [undefined, ...STORY_LANGS]) {
      const thin = STORY_LANGS.map((l) => Boolean(thinChapter(section(SAMPLES[l].text), lang === undefined ? undefined : l)));
      expect(new Set(thin).size, String(lang)).toBe(1);
    }
    expect(new Set(STORY_LANGS.map((l) => isShortText(SAMPLES[l].text, l))).size).toBe(1);
  });

  it("ru: вердикт прежний — слова как есть (wordCount), язык главы ru и без языка совпадают", () => {
    const t = SAMPLES.ru.text;
    expect(thinChapter(section(t), "ru")).toBe(thinChapter(section(t)));
    expect(isShortText(t, "ru")).toBe(wordCount(t) < 25);
    expect(thinChapter(section(t), "ru")).toContain("слов — 29");
  });

  // ТР3: турецкий рассказ (латиница) — не английский порог 0,8: свой коэффициент tr (ТР2, 1,25); суффикс через апостроф — одно слово
  it("tr: язык порога — tr (коэффициент 1,25), английский с турецким именем — en", () => {
    const tr = "Ben Kızılorda'da doğdum. Annem her pazar mantı yapardı, babam da bahçede çalışırdı.";
    expect(isTurkishText(tr)).toBe(true);
    expect(thresholdLang(tr)).toBe("tr");
    expect(ruWords(10, "tr")).toBe(12.5);
    const en = "My grandmother was born in Kızılorda and moved to Almaty after the war with her three sisters.";
    expect(isTurkishText(en)).toBe(false);
    expect(thresholdLang(en)).toBe("en");
    expect(englishWords("Ahmet'in evi")).toBe("Ahmetin evi");
  });
});
