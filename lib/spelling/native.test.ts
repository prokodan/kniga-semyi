// Л6a (#1382, флаг book_any_lang): слой name_spelling у оригиналов на языке рассказа — формы имени по правилам языка
// (правила Л5b, lib/book/names.ts). Переводы и русский текст — прежней заменой, байт в байт; без флага — как было.
import { describe, expect, it } from "vitest";
import { replaceNames } from "@/lib/book/names";
import { spellChapterRow, spellStoryText } from "./apply";
import { createSpeller, spellingRules, spellNative } from "./match";

const edits = [
  { from_ru: "Асан", to_ru: "Әлібек" },
  { from_ru: "Harold", to_ru: "Harald" },
  { from_ru: "Оксана", to_ru: "Олеся" },
  { from_ko: "영숙", to_ko: "영수" },
];
const on = createSpeller(spellingRules(edits), { native: true });
const off = createSpeller(spellingRules(edits));

describe("Л6a: оригинал на языке рассказа — формы имени по правилам языка", () => {
  it("kk: аффикс пересчитан по сингармонизму (Асанға → Әлібекке, Асанмен → Әлібекпен)", () => {
    const r = spellStoryText({ lang: "kk", is_original: true, title: "Асан туралы", text: "Асанға хат жаздым. Асанмен бірге оқыдық.", quote: null }, on);
    expect(r).toMatchObject({ title: "Әлібек туралы", text: "Әлібекке хат жаздым. Әлібекпен бірге оқыдық." });
  });

  it("ko: 조사 по 받침 нового имени (영숙이 → 영수가)", () => {
    expect(spellStoryText({ lang: "ko", is_original: true, title: null, text: "영숙이 왔다. 영숙은 웃었다.", quote: null }, on).text).toBe("영수가 왔다. 영수는 웃었다.");
  });

  it("en и uk: притяжательное 's, украинские падежи", () => {
    expect(spellStoryText({ lang: "en", is_original: true, title: null, text: "Harold's garden.", quote: null }, on).text).toBe("Harald's garden.");
    expect(spellStoryText({ lang: "uk", is_original: true, title: null, text: "Листи від Оксани, разом з Оксаною.", quote: null }, on).text).toBe("Листи від Олесі, разом з Олесею.");
  });

  it("глава, собранная на языке рассказа (scores.origin = язык строки), — тоже по правилам языка", () => {
    const row = { lang: "kk" as const, title: null, text: "Асанның үйі.", epigraph: null, captions: [], scores: { origin: "kk" } };
    expect(spellChapterRow(row, on).text).toBe("Әлібектің үйі.");
  });

  it("перевод (не оригинал) и русский текст — прежней заменой; без флага — как было", () => {
    const tr = { lang: "kk", is_original: false, title: null, text: "Асанға хат жаздым.", quote: null };
    expect(spellStoryText(tr, on)).toEqual(spellStoryText(tr, off));
    const nat = { lang: "kk", is_original: true, title: null, text: "Асанға хат жаздым.", quote: null };
    expect(spellStoryText(nat, off).text).toBe(spellStoryText({ ...nat, is_original: false }, off).text);
    expect(spellNative(on, "Асану", "ru")).toBe(on.text("Асану", "ru"));
    const translated = { lang: "kk" as const, title: null, text: "Асанның үйі.", epigraph: null, captions: [], scores: { from: "ru" } };
    expect(spellChapterRow(translated, on)).toEqual(spellChapterRow(translated, off));
  });
});

describe("replaceNames: несколько имён за один проход", () => {
  it("цепочка «А → Б», «Б → В» не превращает А в В; пересечения — в пользу первого правила", () => {
    expect(replaceNames("Асан и Бота", [{ from: "Асан", to: "Бота" }, { from: "Бота", to: "Сәуле" }], "kk").text).toBe("Бота и Сәуле");
    expect(replaceNames("Mary Ann came", [{ from: "Mary Ann", to: "Marianne" }, { from: "Mary", to: "Maria" }], "en").text).toBe("Marianne came");
  });
});
