// Ф3: чистые правила закрытого показа — кому открыто, что считается пустым списком и испорченной строкой.
import { describe, expect, it } from "vitest";
import { CLOSED, OPEN, SHOW_AREAS, SHOW_MAX, inList, openTo, parseShow, withAccount, withoutAccount, type ShowRecord } from "./state";

const entry = (id: string) => ({ id, at: "2026-12-25T00:00:00.000Z", by: "staff" });
const only = (...ids: string[]): ShowRecord => ({ ...CLOSED, accounts: ids.map(entry) });

describe("кому открыто", () => {
  it("пустой список — никому, ни вошедшему, ни гостю", () => {
    for (const area of SHOW_AREAS) for (const who of ["a", "", null, undefined]) expect(openTo(CLOSED, area, who)).toBe(false);
  });

  it("аккаунт из списка видит оба направления, остальные — ничего", () => {
    const r = only("a", "b");
    for (const area of SHOW_AREAS) {
      expect(openTo(r, area, "a")).toBe(true);
      expect(openTo(r, area, "c")).toBe(false);
      expect(openTo(r, area, null)).toBe(false);
    }
  });

  it("«Открыть всем» — отдельно для центров и для Рода", () => {
    expect(openTo({ ...CLOSED, centers: true }, "centers", null)).toBe(true);
    expect(openTo({ ...CLOSED, centers: true }, "rod", null)).toBe(false);
    expect(openTo({ ...CLOSED, rod: true }, "rod", null)).toBe(true);
    expect(openTo({ ...CLOSED, rod: true }, "centers", null)).toBe(false);
  });
});

describe("правка списка", () => {
  it("повтор ничего не меняет, убранный исчезает, полный список не растёт", () => {
    const r = withAccount(only("a"), entry("b"))!;
    expect(r.accounts.map((a) => a.id)).toEqual(["a", "b"]);
    expect(withAccount(r, entry("a"))).toBe(r);
    expect(inList(withoutAccount(r, "a"), "a")).toBe(false);
    const full = only(...Array.from({ length: SHOW_MAX }, (_, i) => `x${i}`));
    expect(withAccount(full, entry("ещё"))).toBeNull();
    expect(withAccount(full, entry("x0"))).toBe(full);
  });
});

describe("строка настройки", () => {
  it("нет строки — значение по умолчанию; записанная читается как была", () => {
    expect(parseShow(null, OPEN)).toBe(OPEN);
    expect(parseShow(null, CLOSED)).toBe(CLOSED);
    const r = { ...only("a"), rod: true };
    expect(parseShow(JSON.stringify({ v: 1, ...r }), OPEN)).toEqual(r);
  });

  it("испорченная строка закрывает показ, а не открывает; «да» не булевым — это «нет»", () => {
    for (const bad of ["", "{", "null", "[]", '"да"', '{"centers":true}', '{"centers":true,"accounts":{}}']) expect(parseShow(bad, OPEN), bad).toEqual(CLOSED);
    expect(parseShow('{"centers":"true","rod":1,"accounts":[{"id":""},{"id":"a"},null]}', OPEN)).toEqual(CLOSED);
  });
});
