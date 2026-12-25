import { describe, expect, it } from "vitest";
import { codeToSend } from "./auto-code";

const at = (value: string, patch: Partial<Parameters<typeof codeToSend>[0]> = {}) => codeToSend({ on: true, busy: false, value, tried: null, ...patch });

describe("код из письма входит сам (steps_forward)", () => {
  it("ждёт шестую цифру; пробелы из письма не мешают", () => {
    expect(at("12345")).toBeNull();
    expect(at("123456")).toBe("123456");
    expect(at("123 456")).toBe("123456");
    expect(at("1234567")).toBeNull();
  });

  it("один и тот же код сам второй раз не уходит — попытки не тратятся; исправленный уходит", () => {
    expect(at("123456", { tried: "123456" })).toBeNull();
    expect(at("123 456", { tried: "123456" })).toBeNull();
    expect(at("123457", { tried: "123456" })).toBe("123457");
  });

  it("пока идёт проверка или флаг выключен — только кнопка", () => {
    expect(at("123456", { busy: true })).toBeNull();
    expect(at("123456", { on: false })).toBeNull();
  });
});
