// Л3b (#1341): перенос озвучки в прод по выбору — разбор входа workflow и фильтр фраз библиотеки.
import { describe, expect, it } from "vitest";
import { parseSelection, PromoteSelectError, selectionInputs, selectionLine, selectTexts } from "./promote-select";

const KEY_A = "a".repeat(32);
const TEXTS = [
  { key: KEY_A, ref: "A1" },
  { key: "b".repeat(32), ref: "ack:1" },
  { key: "c".repeat(32), ref: "kk:A1", lang: "kk" as const },
  { key: "d".repeat(32), ref: "kk:filler:1", lang: "kk" as const },
];

describe("Л3b: выбор фраз для voice-promote", () => {
  it("по умолчанию ничего: пустой вход — ошибка, а не «всё»", () => {
    expect(() => parseSelection("", "")).toThrow(PromoteSelectError);
    expect(() => parseSelection(undefined, null)).toThrow(/ничего не выбрано/);
  });

  it("всё — только явным all, одним значением", () => {
    expect(parseSelection("all", "")).toEqual({ all: true, langs: [], ids: [] });
    expect(parseSelection("", "ALL").all).toBe(true);
    expect(() => parseSelection("all,kk", "")).toThrow(/только одним значением/);
    expect(() => parseSelection("all", "A1")).toThrow(/только одним значением/);
  });

  it("языки и id: проверка и без повторов; неизвестный язык — ошибка", () => {
    expect(parseSelection(" kk, KK ru ", "A1,A1;ack:1")).toEqual({ all: false, langs: ["kk", "ru"], ids: ["A1", "ack:1"] });
    expect(() => parseSelection("fr", "")).toThrow(/неизвестный язык/);
    expect(() => parseSelection("", "<script>")).toThrow(/непонятный id/);
  });

  it("фильтр: язык фразы (без lang — ru) или ключ / имя; неизвестные id — отдельно", () => {
    const kk = selectTexts(TEXTS, parseSelection("kk", ""));
    expect(kk.texts.map((t) => t.ref)).toEqual(["kk:A1", "kk:filler:1"]);
    const ru = selectTexts(TEXTS, parseSelection("ru", ""));
    expect(ru.texts.map((t) => t.ref)).toEqual(["A1", "ack:1"]);
    const one = selectTexts(TEXTS, parseSelection("", `${KEY_A},kk:filler:1,нет-такой`));
    expect(one.texts.map((t) => t.ref)).toEqual(["A1", "kk:filler:1"]);
    expect(one.unknown).toEqual(["нет-такой"]);
    expect(selectTexts(TEXTS, parseSelection("all", "")).texts).toHaveLength(4);
  });

  it("строка отчёта и входы workflow — без текстов фраз, ключ укорочен", () => {
    expect(selectionLine(parseSelection("kk", KEY_A))).toBe("языки kk · id фраз: 1 (aaaaaaaa)");
    expect(selectionLine(parseSelection("all", ""))).toBe("вся библиотека (all)");
    expect(selectionInputs(parseSelection("kk,ru", "A1"))).toEqual({ langs: "kk,ru", ids: "A1" });
    expect(selectionInputs(parseSelection("all", ""))).toEqual({ langs: "all", ids: "" });
  });
});
