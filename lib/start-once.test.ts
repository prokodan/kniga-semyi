import { describe, expect, it } from "vitest";
import { parseRepeatKey, repeatHeaders, repeatKeyFor } from "./start-once";

describe("#2076: ключ на одно заполнение формы", () => {
  it("тот же рассказчик — прежний ключ, другое имя — новый", () => {
    const a = repeatKeyFor(null, "Мария Ким");
    expect(parseRepeatKey(a)).toEqual(a);
    expect(repeatKeyFor(a, " Мария  Ким ")).toBe(a);
    const b = repeatKeyFor(a, "Пётр Ким");
    expect(b?.key).not.toBe(a?.key);
    expect(repeatHeaders(a)).toEqual({ "idempotency-key": a?.key });
  });

  it("ключ не сделать (старый браузер) — без заголовка", () => {
    expect(repeatHeaders(repeatKeyFor(null, "Мария", () => null))).toEqual({});
  });

  it("из черновика — только целый ключ", () => {
    for (const bad of [null, undefined, "x", {}, { key: "1", who: "а" }, { key: crypto.randomUUID() }]) expect(parseRepeatKey(bad)).toBeNull();
  });
});
