// [А4]: какой дубль играет — выбор человека, иначе лучший (готов, прошёл проверку, выше оценка, меньше пометок).
import { describe, expect, it } from "vitest";
import { bestTake, marksNeeded, playingIndex, playingTake, type TakeMarks } from "./best-take";

const ok = (judge?: number, issues: number = 0): TakeMarks => ({ status: "ready", check_status: "ok", judge_native: judge ?? null, judge_issues: Array.from({ length: issues }, () => ({})) });
const bare: TakeMarks = { status: "ready" };
const fail: TakeMarks = { status: "ready", check_status: "fail", check_note: "совпадение 60 % · распознано: «…»" };
const listen: TakeMarks = { status: "ready", check_status: "fail", check_note: "на слух: культурное слово: toi → twiila · распознано: «…»" };

describe("[А4] лучший дубль", () => {
  it("отметок нет — первый, как раньше", () => {
    expect(bestTake([bare, bare, bare])).toBe(0);
    expect(bestTake([ok(), ok(), ok()])).toBe(0);
    expect(bestTake([])).toBe(0);
  });

  it("проверка важнее оценки: прошёл → не проверен → на слух → не прошёл", () => {
    expect(bestTake([{ ...fail, judge_native: 5 }, listen, bare])).toBe(2);
    expect(bestTake([fail, listen, fail])).toBe(1);
    expect(bestTake([bare, listen, ok(2)])).toBe(2);
    expect(bestTake([{ ...bare, check_status: "error" }, bare, ok()])).toBe(2);
  });

  it("при равной проверке — выше оценка, потом меньше пометок; без оценки — между 4 и 3", () => {
    expect(bestTake([ok(4), ok(5), ok()])).toBe(1); // kk:childhood-03 на staging 24.12
    expect(bestTake([ok(3), ok(), ok(2)])).toBe(1);
    expect(bestTake([ok(), ok(4), ok()])).toBe(1);
    expect(bestTake([ok(5, 2), ok(5, 1), ok(5, 1)])).toBe(1);
  });

  it("не готовый дубль не играет, пока готов другой", () => {
    expect(bestTake([{ status: "failed" }, undefined, fail])).toBe(2);
    expect(bestTake([null, bare])).toBe(1);
  });

  it("выбор человека главнее отметок; битый номер — лучший", () => {
    expect(playingIndex(0, [fail, ok(5), ok(5)])).toBe(0);
    expect(playingIndex(2, [ok(5), ok(5), { status: "failed" }])).toBe(2);
    expect(playingIndex(7, [fail, ok(5)])).toBe(1);
    const marks = new Map([["a", fail], ["b", ok(4)]]);
    expect(playingTake({ takes: ["a", "b"], chosen: null }, marks)).toBe("b");
    expect(playingTake({ takes: ["a", "b"], chosen: 0 }, marks)).toBe("a");
    expect(playingTake({ takes: [], chosen: null }, marks)).toBeNull();
    expect(marksNeeded({ takes: ["a", "b"], chosen: 1 })).toEqual(["b"]);
    expect(marksNeeded({ takes: ["a", "b"], chosen: null })).toEqual(["a", "b"]);
  });
});
