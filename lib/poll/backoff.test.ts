import { describe, expect, it } from "vitest";
import { pollDelay } from "./backoff";

describe("poll_backoff: шаг опроса по времени без изменений (хвост А1г № 6)", () => {
  it("флаг выключен — шаг прежний, сколько ни ждали", () => {
    for (const t of [0, 59_999, 60_000, 120_000, 600_000]) {
      expect(pollDelay(3_000, t, false)).toBe(3_000);
      expect(pollDelay(5_000, t, false)).toBe(5_000);
    }
  });

  it("«Глава готовится» (3 с): 3 → 5 → 10", () => {
    expect(pollDelay(3_000, 0, true)).toBe(3_000);
    expect(pollDelay(3_000, 59_999, true)).toBe(3_000);
    expect(pollDelay(3_000, 60_000, true)).toBe(5_000);
    expect(pollDelay(3_000, 119_999, true)).toBe(5_000);
    expect(pollDelay(3_000, 120_000, true)).toBe(10_000);
    expect(pollDelay(3_000, 900_000, true)).toBe(10_000);
  });

  it("«Собираем главу» (5 с): 5 → 10, не короче базы", () => {
    expect(pollDelay(5_000, 0, true)).toBe(5_000);
    expect(pollDelay(5_000, 60_000, true)).toBe(5_000);
    expect(pollDelay(5_000, 119_999, true)).toBe(5_000);
    expect(pollDelay(5_000, 120_000, true)).toBe(10_000);
  });

  it("экономия за 5 минут без изменений — как в PR А1г: история 100 → 50, глава 60 → 42", () => {
    const count = (base: number, backoff: boolean) => {
      let t = 0;
      let n = 0;
      while (t < 300_000) {
        t += pollDelay(base, t, backoff);
        n++;
      }
      return n;
    };
    expect(count(3_000, false)).toBe(100);
    expect(count(3_000, true)).toBe(50);
    expect(count(5_000, false)).toBe(60);
    expect(count(5_000, true)).toBe(42);
  });
});
