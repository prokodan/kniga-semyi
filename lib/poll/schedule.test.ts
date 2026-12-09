import { describe, expect, it } from "vitest";
import { POLL_SLOW_MS, pollDelay, requestsOver } from "./schedule";

// А1г № 6: расписание опроса. Первая минута — как раньше (пороги экрана ожидания 20 с / 45 с внутри неё).
describe("pollDelay", () => {
  it("история (база 3 с): 3 → 5 → 10 с", () => {
    expect(pollDelay(0, 3_000)).toBe(3_000);
    expect(pollDelay(59_999, 3_000)).toBe(3_000);
    expect(pollDelay(60_000, 3_000)).toBe(5_000);
    expect(pollDelay(119_999, 3_000)).toBe(5_000);
    expect(pollDelay(120_000, 3_000)).toBe(POLL_SLOW_MS);
  });
  it("глава (база 5 с): 5 → 10 с", () => {
    expect(pollDelay(30_000, 5_000)).toBe(5_000);
    expect(pollDelay(90_000, 5_000)).toBe(5_000);
    expect(pollDelay(120_000, 5_000)).toBe(10_000);
  });
  it("пороги экрана ожидания (20 с и 45 с) — в зоне базового шага", () => {
    expect(pollDelay(20_000, 3_000)).toBe(3_000);
    expect(pollDelay(45_000, 3_000)).toBe(3_000);
  });
});

describe("requestsOver — замер «до → после» за 5 минут без изменений", () => {
  it("история: 100 → 50 запросов", () => {
    expect(requestsOver(300_000, 3_000, false)).toBe(100);
    expect(requestsOver(300_000, 3_000)).toBe(50);
  });
  it("глава: 60 → 42 запроса", () => {
    expect(requestsOver(300_000, 5_000, false)).toBe(60);
    expect(requestsOver(300_000, 5_000)).toBe(42);
  });
});
