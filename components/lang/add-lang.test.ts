import { describe, expect, it } from "vitest";
import { addLangView, matchLang } from "./add-lang";

describe("Л2d: лист «Добавить язык» (макет LangAdd)", () => {
  it("казахская семья, рассказ по-казахски, книга RU + KZ: чипы с пометкой рассказа; «можно» — корейский, остальное «скоро»", () => {
    const v = addLangView({ bookLangs: ["ru", "kk"], spokenLangs: ["kk"], packs: ["general", "kz"], flags: { kk: true } });
    expect(v.chips).toEqual([
      { code: "ru", native: "Русский", spoken: false },
      { code: "kk", native: "Қазақша", spoken: true },
    ]);
    expect(v.recommended).toEqual([]);
    expect(v.all.map((x) => [x.code, x.status])).toEqual([
      ["ko", "can"],
      ["en", "soon"],
      ["uk", "soon"],
    ]);
  });

  it("рекомендуем: язык рассказа и язык традиций; корё мар рассказа — корейский; корё мар в списках нет", () => {
    const ua = addLangView({ bookLangs: ["ru"], spokenLangs: ["uk"], packs: ["general", "ua"], flags: { kk: true } });
    expect(ua.recommended.map((x) => [x.code, x.why, x.status])).toEqual([["uk", "spoken", "soon"]]);
    const kr = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru", "koryo"], packs: ["general", "koryo"], flags: { kk: true } });
    expect(kr.recommended.map((x) => [x.code, x.why])).toEqual([["ko", "spoken"]]);
    const kz = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru"], packs: ["general", "kz"], flags: { kk: true } });
    expect(kz.recommended.map((x) => [x.code, x.why, x.status])).toEqual([["kk", "culture", "can"]]);
    for (const v of [ua, kr, kz]) expect([...v.recommended, ...v.all].map((x) => x.code)).not.toContain("koryo");
  });

  it("Л2b-1 (book_any_lang): общий порт — en и uk тоже «можно»", () => {
    const v = addLangView({ bookLangs: ["ru", "kk"], spokenLangs: ["uk"], packs: ["general", "ua"], flags: { kk: true, any: true } });
    expect(v.recommended.map((x) => [x.code, x.status])).toEqual([["uk", "can"]]);
    expect(v.all.map((x) => [x.code, x.status])).toEqual([
      ["en", "can"],
      ["ko", "can"],
    ]);
  });

  it("ТР1: турецкий — только с флагом lang_tr (без флага его нет даже как «скоро»)", () => {
    const off = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru"], packs: ["general"], flags: { kk: true, any: true } });
    expect([...off.recommended, ...off.all].map((x) => x.code)).not.toContain("tr");
    const on = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru"], packs: ["general"], flags: { kk: true, any: true, tr: true } });
    expect(on.all.find((x) => x.code === "tr")).toMatchObject({ native: "Türkçe", status: "can" });
  });

  it("поиск — по названию на языке, по-русски и по коду", () => {
    const x = { code: "uk", native: "Українська", ru: "украинский" };
    expect(matchLang(x, "укр")).toBe(true);
    expect(matchLang(x, "Укра")).toBe(true);
    expect(matchLang(x, "UK")).toBe(true);
    expect(matchLang(x, "")).toBe(true);
    expect(matchLang(x, "корей")).toBe(false);
  });
});
