// #545 «Слова нашей семьи» на языках книги и #548 «Наказ внукам» в книге (флаг book_assembler).
import { describe, expect, it } from "vitest";
import { KORYO_GLOSSARY } from "@/content/packs/koryo/glossary";
import { KZ_GLOSSARY } from "@/content/packs/kz/glossary";
import { behestLines, behestView, storedBehestOf, type StoredBehest } from "./behest";
import { familyWords, meaningIn, wordLine } from "./words";

const KZ_TEXT = "Әже с нами жила. Көке мой шофёром работал, апа в колхозе. На той пекли бауырсақ, ставили киіз үй, а нағашы ата пел.";
const KR_TEXT = "Аппади работал в колхозе, омани варила кукси. На асянди собиралась вся родня, хальмони пекла чальтоги.";

describe("#545: значения слов на языке части книги", () => {
  it("RU + KZ: у казахских слов — значение по-казахски, русское остаётся", () => {
    const { words } = familyWords({ texts: [KZ_TEXT], packs: ["kz"], entities: [] });
    const aje = words.find((w) => w.word === "әже")!;
    expect(aje.meaning).toBe("бабушка");
    expect(aje.meanings?.kk).toBe("әкенің немесе ананың анасы");
    expect(meaningIn(aje, "kk")).toEqual({ text: "әкенің немесе ананың анасы", lang: "kk", own: true });
    expect(wordLine(aje, "kk")).toBe("әкенің немесе ананың анасы");
    expect(words.find((w) => w.word === "нағашы ата")!.meanings?.kk).toBe("ананың әкесі");
  });

  it("RU + KR: у слов корё мар — значение по-корейски вместе с эквивалентом", () => {
    const { words } = familyWords({ texts: [KR_TEXT], packs: ["koryo"], entities: [] });
    const kuksi = words.find((w) => w.word === "кукси")!;
    expect(kuksi.equivalents.ko).toBe("국수");
    expect(wordLine(kuksi, "ko")).toBe("국수 — 고려인식 차가운 국수, 잔치의 대표 음식");
    // значение и эквивалент совпадают — одной строкой
    expect(wordLine(words.find((w) => w.word === "аппади")!, "ko")).toBe("아버지");
    // эквивалент уже в скобках внутри значения — не повторяем
    expect(wordLine(words.find((w) => w.word === "асянди")!, "ko")).toBe("아이의 첫 생일 잔치(돌잔치)");
  });

  it("нет значения на языке части — слово идёт с русским значением, а не пропадает", () => {
    const own = { word: "хансик", meaning: "весенний день поминовения", equivalents: {}, source: "family" };
    expect(meaningIn(own, "kk")).toEqual({ text: "весенний день поминовения", lang: "ru", own: false });
    expect(wordLine(own, "ko")).toBeNull();
    // пояснение семьи — по-русски; значение глоссария на другом языке его не подменяет
    const { words } = familyWords({ texts: [KZ_TEXT], packs: ["kz"], entities: [{ kind: "word", name_ru: "көке", description: "так мы звали папу" }] });
    const koke = words.find((w) => w.word === "көке")!;
    expect(koke).toMatchObject({ meaning: "так мы звали папу", source: "family" });
    expect(wordLine(koke, "kk")).toBeNull();
  });

  it("AMBIGUOUS: «Алма-Ата» не даёт слова «ата»; «той» (в той комнате) из глоссария не берётся; «ата» сам по себе — да", () => {
    const one = familyWords({ texts: ["Мы переехали в Алма-Ату в шестидесятом, жили у вокзала Алма-Ата II."], packs: ["kz"], entities: [] });
    expect(one.words.map((w) => w.word)).not.toContain("ата");
    const two = familyWords({ texts: ["В той комнате спал ата, а Кзыл-Орда была далеко."], packs: ["kz"], entities: [] });
    expect(two.words.map((w) => w.word)).toEqual(["ата"]);
    // корё-сарам — через дефис со строчной: остаётся словом
    expect(familyWords({ texts: ["Мы корё-сарам, так нас и звали."], packs: ["koryo"], entities: [] }).words.map((w) => w.word)).toEqual(["корё-сарам"]);
  });

  it("значения для читателя — без служебных пометок и без русских букв в корейском", () => {
    for (const t of KZ_GLOSSARY) if (t.meaning_kk) expect(t.meaning_kk, t.kk).not.toMatch(/[ㄱ-힣]|→|#\d|не «/);
    for (const t of KORYO_GLOSSARY) if (t.meaning_ko) expect(t.meaning_ko, t.ru[0]).not.toMatch(/[А-Яа-яЁё]|→/);
    expect(KZ_GLOSSARY.filter((t) => t.meaning_kk).length).toBeGreaterThanOrEqual(25);
    expect(KORYO_GLOSSARY.filter((t) => t.meaning_ko).length).toBeGreaterThanOrEqual(20);
  });
});

describe("#548: «Наказ внукам» в книге", () => {
  const live = [
    { text: "Берегите друг друга.", storyId: "s1" },
    { text: "Родной язык не забывайте.", storyId: "s1" },
  ];

  it("рассказ по-русски: фраза дословно, перевод — только годный", () => {
    const stored: StoredBehest = { hash: "h", origin: "ru", langs: ["ko"], phrases: [{ text: "Берегите друг друга.", storyId: "s1", tr: { ko: "서로를 아끼거라." } }, { text: "Родной язык не забывайте.", storyId: "s1", tr: {} }] };
    expect(behestLines(behestView(live, stored))).toEqual([
      { text: "Берегите друг друга.", tr: { ko: "서로를 아끼거라." }, storyId: "s1" },
      { text: "Родной язык не забывайте.", tr: {}, storyId: "s1" },
    ]);
    // фразу поправили после перевода — перевод старой фразы к новой не приклеивается
    expect(behestLines(behestView([{ text: "Берегите друг друга, дети.", storyId: "s1" }], stored))[0]!.tr).toEqual({});
    // перевода ещё нет — как раньше
    expect(behestLines(behestView(live, null)).map((l) => l.tr)).toEqual([{}, {}]);
  });

  it("рассказ по-казахски: в основной части — русский перевод, ниже казахский оригинал; без перевода — оригинал один раз", () => {
    const stored: StoredBehest = { hash: "h", origin: "kk", langs: ["ru"], phrases: [{ text: "Тіліңді ұмытпа, балам.", storyId: "s1", tr: { ru: "Не забывай свой язык, дитя моё." } }, { text: "Жеті атаңды біл.", storyId: "s1", tr: {} }] };
    expect(behestLines(behestView(live, stored))).toEqual([
      { text: "Не забывай свой язык, дитя моё.", tr: { kk: "Тіліңді ұмытпа, балам." }, storyId: "s1" },
      { text: "Жеті атаңды біл.", tr: {}, storyId: "s1" },
    ]);
  });

  it("сохранённый перевод ищем у главы «Слова внукам» своего рассказчика", () => {
    const b = { hash: "h", origin: "ru", langs: [], phrases: [{ text: "Х.", storyId: "s1", tr: {} }] };
    const rows = [
      { block: "roots", storyteller_id: "a", scores: { behest: b } },
      { block: "legacy", storyteller_id: "b", scores: { behest: b } },
      { block: "legacy", storyteller_id: "a", scores: { behest: b } },
    ];
    expect(storedBehestOf(rows, "a")?.hash).toBe("h");
    expect(storedBehestOf(rows.slice(0, 2), "a")).toBeNull();
    expect(storedBehestOf(rows, null)).toBeNull();
  });
});
