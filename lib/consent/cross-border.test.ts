// Ф5 (#1715): второе согласие и отзыв — решает последняя строка; черновик на настоящем сайте не считается.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { CROSS_BORDER_VERSION, crossBorderState, crossBorderVersionOk, isDraftVersion } from "./cross-border";
import { crossBorderConsent, giveCrossBorder, hasRecordingConsent, withdrawCrossBorder } from "./index";
import type { FamilyConsent } from "./rules";

const at = (min: number) => new Date(Date.UTC(2026, 11, 26, 10, min)).toISOString();
const row = (min: number, p: Partial<FamilyConsent> = {}) => ({ kind: "cross_border" as const, action: "given" as const, consent_version: "3.0", created_at: at(min), ...p });

describe("crossBorderState", () => {
  it("нет строки — none; согласие на запись не считается", () => {
    expect(crossBorderState([], true)).toBe("none");
    expect(crossBorderState([row(1, { kind: "recording" })], true)).toBe("none");
  });
  it("решает последняя строка, в каком порядке их ни прочитали", () => {
    const rows = [row(1), row(2, { action: "withdrawn" }), row(3)];
    expect(crossBorderState(rows, true)).toBe("given");
    expect(crossBorderState([...rows].reverse(), true)).toBe("given");
    expect(crossBorderState([row(3, { action: "withdrawn" }), row(1)], true)).toBe("withdrawn");
  });
  it("дали и отозвали в одну миллисекунду — отозвано", () => {
    expect(crossBorderState([row(1), row(1, { action: "withdrawn" })], true)).toBe("withdrawn");
    expect(crossBorderState([row(1, { action: "withdrawn" }), row(1)], true)).toBe("withdrawn");
  });
  it("старый текст не считается нигде, черновик — на настоящем сайте; отзыв по черновику действует", () => {
    for (const v of ["1.0", "2.9", "", "x"]) expect(crossBorderVersionOk(v, false)).toBe(false);
    expect(crossBorderState([row(1, { consent_version: "3.0-draft" })], true)).toBe("none");
    expect(crossBorderState([row(1, { consent_version: "3.0-draft" })], false)).toBe("given");
    expect(crossBorderState([row(1, { consent_version: "3.0-draft", action: "withdrawn" })], true)).toBe("withdrawn");
    expect(crossBorderVersionOk("3.1", true)).toBe(true);
  });
  it("текст пока черновик: публикация — только после юриста (docs/legal/consent-v3-draft.md)", () => {
    expect(isDraftVersion(CROSS_BORDER_VERSION)).toBe(true);
  });
});

describe("дать и отозвать", () => {
  const saved = process.env.APP_ENV;
  beforeEach(() => {
    process.env.APP_ENV = "preview";
    vi.useFakeTimers({ now: Date.parse(at(0)) });
  });
  afterEach(() => {
    vi.useRealTimers();
    if (saved === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = saved;
  });

  it("дали → отозвали → дали снова; согласие на запись этим не появляется", async () => {
    const f = crypto.randomUUID();
    expect(await crossBorderConsent(f)).toBe("none");
    const given = await giveCrossBorder(f, "screen");
    expect(given).toMatchObject({ kind: "cross_border", action: "given", storyteller_id: null, consent_version: CROSS_BORDER_VERSION });
    expect(await crossBorderConsent(f)).toBe("given");
    expect(hasRecordingConsent({ id: "s", consent_at: null }, [given!])).toBe(false);
    vi.advanceTimersByTime(1000);
    await withdrawCrossBorder(f, "cabinet");
    expect(await crossBorderConsent(f)).toBe("withdrawn");
    vi.advanceTimersByTime(1000);
    await giveCrossBorder(f, "cabinet");
    expect(await crossBorderConsent(f)).toBe("given");
    expect(await crossBorderConsent(crypto.randomUUID())).toBe("none");
  });

  it("настоящий сайт: черновик не записываем и не считаем, отзыв принимаем", async () => {
    const f = crypto.randomUUID();
    await giveCrossBorder(f, "screen");
    process.env.APP_ENV = "production";
    expect(await crossBorderConsent(f)).toBe("none");
    expect(await giveCrossBorder(f, "screen")).toBeNull();
    vi.advanceTimersByTime(1000);
    expect((await withdrawCrossBorder(f, "cabinet")).action).toBe("withdrawn");
    expect(await crossBorderConsent(f)).toBe("withdrawn");
  });
});
