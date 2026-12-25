// Флаг name_spelling: что из правки становится заменой и как замены доходят до рассказа, главы, story_texts и сказки.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { grandchildrenChanged, spellChapterRow, spellChapterVoices, spellingEditOf, spellStory, spellStoryText, spellTaleView } from "./apply";
import { createSpeller, NO_SPELLING, spellingRules } from "./match";

const sp = createSpeller(spellingRules([{ from_ru: "Күлшат", to_ru: "Күләш", from_ko: "퀼샤트", to_ko: "퀼라시" }, { from_ru: "Галя Тэнг", to_ru: "Галя Тен" }]));

describe("spellingEditOf: правка → замена", () => {
  it("человек: имя с заглавной — да; роль («отец») — нет; корейское — у людей и мест", () => {
    expect(spellingEditOf("person", { name_ru: "Күлшат", name_ko: "퀼샤트" }, { name_ru: "Күләш", name_ko: "퀼라시" })).toEqual({ from_ru: "Күлшат", to_ru: "Күләш", from_ko: "퀼샤트", to_ko: "퀼라시" });
    expect(spellingEditOf("person", { name_ru: "отец" }, { name_ru: "Ким Ён Хо" })).toBeNull();
    expect(spellingEditOf("person", { name_ru: "отец", name_ko: "아버지" }, { name_ru: "Ким Ён Хо", name_ko: "김영호" })).toEqual({ from_ru: null, to_ru: null, from_ko: "아버지", to_ko: "김영호" });
    expect(spellingEditOf("place", { name_ru: "Посьет" }, { name_ru: "Посьет" })).toBeNull();
  });
  it("слово корё мар: русское — да (со строчной тоже), корейское — нет (#138)", () => {
    expect(spellingEditOf("word", { name_ru: "кукси", name_ko: "국수" }, { name_ru: "куксу", name_ko: "국시" })).toEqual({ from_ru: "кукси", to_ru: "куксу", from_ko: null, to_ko: null });
  });
});

describe("показ: рассказ, глава сборщика, story_texts, сказка", () => {
  it("#883: страница голосов главы — названия рассказов, подзаголовок и эпиграф", () => {
    const v = {
      voices: [{ title: "Күлшат апа", source: "Из рассказа «Галя Тэнг»" }, { title: "퀼샤트 이야기" }, { title: null }],
      chapter: { texts: { ru: { title: "Дом Гали Тэнг", epigraph: "Күлшат пела" }, ko: { title: "퀼샤트", epigraph: null } } },
    };
    const r = spellChapterVoices(v, sp);
    expect(r.voices).toEqual([{ title: "Күләш апа", source: "Из рассказа «Галя Тен»" }, { title: "퀼라시 이야기" }, { title: null }]);
    expect(r.chapter!.texts).toEqual({ ru: { title: "Дом Гали Тен", epigraph: "Күләш пела" }, ko: { title: "퀼라시", epigraph: null } });
    expect(spellChapterVoices(v, NO_SPELLING)).toBe(v);
  });
  it("#883: страница применяет замены до показа", () => {
    const page = readFileSync("app/listen/chapter/[storytellerId]/[block]/page.tsx", "utf8");
    expect(page).toContain("spellChapterVoices(data, spell)");
  });
  it("рассказ: русские поля — русскими заменами, *_ko — корейскими", () => {
    const s = spellStory({ title: "Күлшат апа", quote: "Галю Тэнг помню", text_ru: "Күлшатты звали к столу.", title_ko: "퀼샤트 아파", quote_ko: null, text_ko: "퀼샤트가 왔다." }, sp);
    expect(s).toEqual({ title: "Күләш апа", quote: "Галю Тен помню", text_ru: "Күләшты звали к столу.", title_ko: "퀼라시 아파", quote_ko: null, text_ko: "퀼라시가 왔다." });
  });
  it("глава: по языку строки, с эпиграфом, связкой и подзаголовками", () => {
    const ru = spellChapterRow({ lang: "ru" as const, title: "Күлшат", text: "С Галей Тэнг.", epigraph: "Күлшатқа", link: "Про Күлшат", captions: [{ paragraph: 0, text: "Күлшат", item: "x" }] }, sp);
    expect(ru).toEqual({ lang: "ru", title: "Күләш", text: "С Галей Тен.", epigraph: "Күләшқа", link: "Про Күләш", captions: [{ paragraph: 0, text: "Күләш", item: "x" }] });
    const ko = spellChapterRow({ lang: "ko" as const, title: "퀼샤트", text: "퀼샤트는", epigraph: null, captions: [] }, sp);
    expect(ko).toEqual({ lang: "ko", title: "퀼라시", text: "퀼라시는", epigraph: null, captions: [] });
    expect(spellStoryText({ lang: "kk", title: "Күлшат", text: "Күлшатты", quote: null }, sp)).toEqual({ lang: "kk", title: "Күләш", text: "Күләшты", quote: null });
  });
  it("без правок — тот же объект (байт в байт)", () => {
    const s = { title: "Күлшат", text_ru: "x" };
    expect(spellStory(s, NO_SPELLING)).toBe(s);
  });
  it("сказка: заголовок, страницы, тексты по языкам", () => {
    const v = spellTaleView(
      { title: "Күлшат и лиса", childName: null, storytellerName: "Күлшат", pages: [{ text: "Жила-была Күлшат" }], base: { texts: { ru: { title: "Күлшат", pages: ["Күлшатты"] }, ko: { title: "퀼샤트", pages: ["퀼샤트가"] } } } },
      sp,
    );
    expect(v.title).toBe("Күләш и лиса");
    expect(v.storytellerName).toBe("Күләш");
    expect(v.pages[0]!.text).toBe("Жила-была Күләш");
    expect(v.base!.texts.ko).toEqual({ title: "퀼라시", pages: ["퀼라시가"] });
  });
});

describe("состав внуков сказки", () => {
  const ren = createSpeller(spellingRules([{ from_ru: "Аня", to_ru: "Анна" }]));
  it("переименование — не перемена; добавили / убрали — перемена; старая сказка без списка — нет", () => {
    expect(grandchildrenChanged(["Аня", "Тимур"], ["Тимур", "Анна"], ren)).toBe(false);
    expect(grandchildrenChanged(["Аня", "Тимур"], ["Анна", "Тимур", "Лия"], ren)).toBe(true);
    expect(grandchildrenChanged(["Аня", "Тимур"], ["Тимур"], ren)).toBe(true);
    expect(grandchildrenChanged(undefined, ["Тимур"], ren)).toBe(false);
  });
});
