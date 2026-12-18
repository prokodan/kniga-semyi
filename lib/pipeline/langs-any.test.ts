// Л2b-1 (#1307, флаг book_any_lang): языки книги — от реестра, без зашитых ru / ko / kk. Без флага — как было.
import { describe, expect, it } from "vitest";
import {
  ALL_BOOK_LANGS,
  anyBookLangChoices,
  BOOK_LANG_CHOICES,
  bookLangAllowed,
  effectiveBookLangs,
  extraBookLangs,
  extraLangs,
  LEGACY_BOOK_LANGS,
  parseBookLangChoice,
  targetLangs,
  translationTargets,
} from "./langs";

const fam = (book_langs: string[]) => ({ book_langs });

describe("языки книги от реестра (Л2b-1)", () => {
  it("все языки слоя book — ru, en, kk, ko, uk, tr; старые (без book_any_lang) — ru, kk, ko", () => {
    expect([...ALL_BOOK_LANGS]).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    expect([...LEGACY_BOOK_LANGS]).toEqual(["ru", "kk", "ko"]);
    expect(bookLangAllowed("en", { kk: true })).toBe(false);
    expect(bookLangAllowed("en", { kk: true, any: true })).toBe(true);
    expect(bookLangAllowed("kk", { kk: false, any: true })).toBe(false); // kk — по-прежнему за lang_kk
    expect(bookLangAllowed("koryo", { kk: true, any: true })).toBe(false);
    // ТР1: турецкий — только с lang_tr и book_any_lang
    expect(bookLangAllowed("tr", { kk: true, any: true })).toBe(false);
    expect(bookLangAllowed("tr", { kk: true, tr: true })).toBe(false);
    expect(bookLangAllowed("tr", { kk: true, any: true, tr: true })).toBe(true);
    expect(bookLangAllowed("ru", { kk: false })).toBe(true);
  });

  it("без book_any_lang — старые языки как было (kk без lang_kk → ru, ko); Л8a (A-10): en / uk в book_langs → языки книги как есть", () => {
    expect(effectiveBookLangs(fam(["ru", "kk"]), true)).toEqual(["ru", "kk"]);
    expect(effectiveBookLangs(fam(["ru", "kk"]), false)).toEqual(["ru", "ko"]);
    // A-10 (#1403): откат book_any_lang не делает книгу русско-корейской (раньше — ["ru", "ko"])
    expect(effectiveBookLangs(fam(["kk", "en"]), true)).toEqual(["kk", "en"]);
    expect(effectiveBookLangs(fam(["kk", "en"]), false)).toEqual(["kk", "en"]);
    expect(effectiveBookLangs(fam(["en"]), { kk: true, any: false })).toEqual(["en"]);
    expect(effectiveBookLangs(fam(["ru", "uk"]), { kk: false, any: false })).toEqual(["ru", "uk"]);
    expect(effectiveBookLangs(fam(["kk", "en"]), { kk: false, any: true })).toEqual(["kk", "en"]); // kk без lang_kk у новой книги — без подмены
    expect(effectiveBookLangs(fam(["ru", "ko", "kk"]), true)).toEqual(["ru", "ko", "kk"]);
    expect(effectiveBookLangs(fam(["ru", "ko", "en"]), true)).toEqual(["ru", "ko"]); // en третьим без флага не берём
    expect(effectiveBookLangs(fam([]), true)).toEqual(["ru", "ko"]);
  });

  it("с book_any_lang — любые 1–2 базовых языка, первый — основной; докупленные — любые, в том числе ru", () => {
    const any = { kk: true, any: true };
    expect(effectiveBookLangs(fam(["kk"]), any)).toEqual(["kk"]);
    expect(effectiveBookLangs(fam(["en"]), any)).toEqual(["en"]);
    expect(effectiveBookLangs(fam(["uk", "en"]), any)).toEqual(["uk", "en"]);
    expect(effectiveBookLangs(fam(["kk", "en", "ru", "uk", "en"]), any)).toEqual(["kk", "en", "ru", "uk"]);
    expect(extraLangs(fam(["kk", "en", "ru"]), ["kk", "en"], any)).toEqual(["ru"]);
    expect(extraBookLangs(fam(["kk", "en", "ru", "ko"]), ["kk", "en"])).toEqual(["ko"]); // старая функция — без ru и новых
    expect(extraLangs(fam(["kk", "en"]), ["kk"], any)).toEqual([]); // одноязычная книга: добавленный язык — второй
  });

  it("ТР3 (#1529): докупленный турецкий — только с lang_tr; базовая пара с tr — как есть", () => {
    expect(effectiveBookLangs(fam(["ru", "kk", "tr"]), { kk: true, any: true })).toEqual(["ru", "kk"]);
    expect(effectiveBookLangs(fam(["ru", "kk", "tr"]), { kk: true, any: true, tr: true })).toEqual(["ru", "kk", "tr"]);
    expect(effectiveBookLangs(fam(["tr", "ru"]), { kk: true, any: true, tr: true })).toEqual(["tr", "ru"]);
  });

  it("каждый язык книги — оригинал или один перевод с оригинала", () => {
    expect(translationTargets(["kk", "en"], "kk")).toEqual(["en"]);
    expect(translationTargets(["ru", "ko"], "kk")).toEqual(["ru", "ko"]);
    expect(translationTargets(["ru", "ko"])).toEqual(["ko"]);
    expect(targetLangs(["ru", "ko", "uk"])).toEqual(["ko", "uk"]);
  });

  it("варианты «Языки книги»: без флага — прежние три; с флагом — от реестра, 1–2 языка за одну цену", () => {
    expect(BOOK_LANG_CHOICES.map((c) => c.id)).toEqual(["ru,ko", "ru,kk", "ru"]);
    const all = anyBookLangChoices();
    expect(all.filter((c) => c.langs.length === 1).map((c) => c.id)).toEqual(["ru", "en", "kk", "ko", "uk"]);
    expect(all).toHaveLength(5 + 5 * 4);
    expect(all.find((c) => c.id === "kk,en")).toMatchObject({ langs: ["kk", "en"], label: "Казахский и английский" });
    expect(anyBookLangChoices({ kk: false, any: true }).some((c) => c.langs.includes("kk"))).toBe(false);
    expect(parseBookLangChoice("kk,en", { kk: true, any: true })).toEqual(["kk", "en"]);
    expect(parseBookLangChoice("kk,kk", { kk: true, any: true })).toBeNull();
    expect(parseBookLangChoice("ru,en,uk", { kk: true, any: true })).toBeNull();
    expect(parseBookLangChoice("en", { kk: true })).toBeNull();
  });
});
