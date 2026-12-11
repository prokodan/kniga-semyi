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
});
