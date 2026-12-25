// А6-1: экран «Книга переезжает» возвращает только на свой сайт.
import { describe, expect, it } from "vitest";
import { backPath } from "./MovingReturn";

describe("backPath", () => {
  it("свой путь — да, чужой хост и мусор — на главную", () => {
    expect(backPath("#/record/abc")).toBe("/record/abc");
    expect(backPath("#%2Fcheckout%2Fabc")).toBe("/checkout/abc");
    expect(backPath("#//evil.example")).toBe("/");
    expect(backPath("#https://evil.example")).toBe("/");
    expect(backPath("#/\\evil")).toBe("/");
    expect(backPath("#%E0%A4%A")).toBe("/");
    expect(backPath("")).toBe("/");
  });

  it("#1942: служебные символы (табуляция, переводы строки, прочие) — на главную: браузер выбрасывает их из адреса", () => {
    for (const ch of ["\t", "\n", "\r", "\0", "\x1f", "\x7f"]) {
      expect(backPath(`#${encodeURIComponent(`/record${ch}/abc`)}`)).toBe("/");
      expect(backPath(`#/record${ch}`)).toBe("/");
    }
  });
});
