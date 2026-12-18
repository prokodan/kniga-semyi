import { describe, expect, it } from "vitest";
import { namesReply } from "./reply";

describe("namesReply (#1560)", () => {
  it("готово — только ссылка, без списка имён", () => {
    expect(namesReply({ state: "ready", url: "https://x/a.m4a", names: ["А", "Б"] })).toEqual({ state: "ready", url: "https://x/a.m4a" });
  });
  it("занято — время повтора не меньше 5 с", () => {
    expect(namesReply({ state: "busy", retryInSec: 120 })).toEqual({ state: "busy", retryInSec: 120 });
    expect(namesReply({ state: "busy", retryInSec: 0 })).toEqual({ state: "busy", retryInSec: 5 });
  });
  it("пусто и ошибка — без кода наружу", () => {
    expect(namesReply({ state: "empty" })).toEqual({ state: "empty" });
    expect(namesReply({ state: "error", code: "no_db" })).toEqual({ state: "error" });
  });
});
