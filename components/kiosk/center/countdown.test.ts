import { describe, expect, it } from "vitest";
import { minutesLeft, waitUntil } from "./countdown";

describe("пауза после неверных кодов (#1939)", () => {
  const start = Date.parse("2026-12-24T10:00:00Z");
  const until = waitUntil(5, start);

  it("минуты убывают сами, последняя — «1», потом снова ввод", () => {
    const after = (sec: number) => minutesLeft(until, start + sec * 1000);
    expect([0, 59, 60, 61, 239, 241, 299, 300, 301].map(after)).toEqual([5, 5, 4, 4, 2, 1, 1, null, null]);
  });

  it("планшет спал дольше паузы — ждать уже не надо", () => expect(minutesLeft(until, start + 3_600_000)).toBeNull());
});
