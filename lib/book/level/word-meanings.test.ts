import { describe, expect, it } from "vitest";
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import { WORD_MEANINGS } from "./word-meanings";
import { familyWords, wordLine } from "./words";

describe("Л4b #1347: «Слова нашей семьи» на en / uk", () => {
  it("у каждого слова глоссария со значением kk / ko есть значение en и uk", () => {
    const keys = [
      ...KZ_GLOSSARY.filter((t) => t.meaning_kk).map((t) => `kz:${t.kk}`),
      ...KORYO_GLOSSARY.filter((t) => t.meaning_ko).map((t) => `koryo:${t.ru[0]!.replace(/\*$/, "")}`),
    ];
    expect(keys.filter((k) => !WORD_MEANINGS[k])).toEqual([]);
    expect(Object.keys(WORD_MEANINGS).filter((k) => !keys.includes(k))).toEqual([]);
  });

  it("en — латиница без кириллицы и ’, uk — без русских букв ы э ъ ё", () => {
    for (const [k, t] of Object.entries(WORD_MEANINGS)) {
      expect(`${t.term} ${t.en}`, k).not.toMatch(/[а-яёәғқңөұүһі]|’/i);
      expect(t.uk, k).not.toMatch(/[ыэъё]/i);
    }
  });

  it("вставка: en — «написание — значение», uk — значение; слово семьи без глоссария на en / uk не печатается", () => {
    const { words } = familyWords({ texts: ["На стол ставили бесбармак, а аппади пел."], packs: ["kz", "koryo"], entities: [] });
    const besh = words.find((w) => w.word === "бесбармак")!;
    expect(wordLine(besh, "en")).toMatch(/^beshbarmak — boiled meat/);
    expect(wordLine(besh, "uk")).toMatch(/^варене м’ясо/);
    const appadi = words.find((w) => w.word === "аппади")!;
    expect(wordLine(appadi, "ko")).toBe("아버지");
    expect(wordLine(appadi, "en")).toBe("appadi — father");
    expect(wordLine({ equivalents: { en: "x" }, meanings: {} }, "en")).toBeNull();
  });
});
