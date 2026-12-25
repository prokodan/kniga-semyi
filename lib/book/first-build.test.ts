import { describe, expect, it } from "vitest";
import { firstBuild } from "./first-build";

const at = (patch: Partial<Parameters<typeof firstBuild>[0]> = {}) => firstBuild({ on: true, status: "draft", hasPdf: false, ready: 1, ...patch });

describe("первый PDF собирается сам (steps_forward)", () => {
  it("рассказы готовы, файла ещё не было — собираем", () => expect(at()).toBe(true));
  it("готовый файл сам не пересобирается, даже если устарел", () => {
    expect(at({ hasPdf: true, status: "ready" })).toBe(false);
    expect(at({ hasPdf: true, status: "draft" })).toBe(false);
  });
  it("уже собирается, не получилось, нечего собирать, флаг выключен — нет", () => {
    expect(at({ status: "building" })).toBe(false);
    expect(at({ status: "failed" })).toBe(false);
    expect(at({ ready: 0 })).toBe(false);
    expect(at({ on: false })).toBe(false);
  });
});
