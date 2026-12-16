import { describe, expect, it } from "vitest";
import { addLangView, matchLang } from "./add-lang";

describe("Л2d: лист «Добавить язык» (макет LangAdd)", () => {
  it("казахская семья, рассказ по-казахски, книга RU + KZ: чипы с пометкой рассказа; «можно» — корейский, остальное «скоро»", () => {
    const v = addLangView({ bookLangs: ["ru", "kk"], spokenLangs: ["kk"], packs: ["general", "kz"] });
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
    const ua = addLangView({ bookLangs: ["ru"], spokenLangs: ["uk"], packs: ["general", "ua"] });
    expect(ua.recommended.map((x) => [x.code, x.why, x.status])).toEqual([["uk", "spoken", "soon"]]);
    const kr = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru", "koryo"], packs: ["general", "koryo"] });
    expect(kr.recommended.map((x) => [x.code, x.why])).toEqual([["ko", "spoken"]]);
    const kz = addLangView({ bookLangs: ["ru"], spokenLangs: ["ru"], packs: ["general", "kz"] });
    expect(kz.recommended.map((x) => [x.code, x.why, x.status])).toEqual([["kk", "culture", "can"]]);
    for (const v of [ua, kr, kz]) expect([...v.recommended, ...v.all].map((x) => x.code)).not.toContain("koryo");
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
