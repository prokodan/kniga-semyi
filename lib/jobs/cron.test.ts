// А2б: расписание заданий — cron из 5 полей (UTC) и «последняя минута расписания» для тика.
import { describe, expect, it } from "vitest";
import { cronMatches, latestSlot, parseCron } from "./cron";

const at = (s: string) => Date.parse(s);

describe("parseCron / cronMatches", () => {
  it("*/5, списки, диапазоны, шаг в диапазоне", () => {
    const c = parseCron("*/5 3,4 * * 1-5");
    expect(cronMatches(c, new Date("2026-12-07T03:10:00Z"))).toBe(true); // пн
    expect(cronMatches(c, new Date("2026-12-07T03:11:00Z"))).toBe(false);
    expect(cronMatches(c, new Date("2026-12-06T03:10:00Z"))).toBe(false); // вс
    expect([...parseCron("10-50/20 * * * *").minute]).toEqual([10, 30, 50]);
  });

  it("воскресенье — 0 и 7; день месяца ИЛИ день недели, если заданы оба", () => {
    expect(cronMatches(parseCron("0 4 * * 7"), new Date("2026-12-06T04:00:00Z"))).toBe(true);
    const c = parseCron("0 0 1 * 1");
    expect(cronMatches(c, new Date("2026-12-01T00:00:00Z"))).toBe(true); // 1-е число (вт)
    expect(cronMatches(c, new Date("2026-12-07T00:00:00Z"))).toBe(true); // понедельник
    expect(cronMatches(c, new Date("2026-12-08T00:00:00Z"))).toBe(false);
  });

  it("мусор — ошибка, а не тихое «никогда»", () => {
    expect(() => parseCron("* * * *")).toThrow();
    expect(() => parseCron("61 * * * *")).toThrow();
    expect(() => parseCron("*/0 * * * *")).toThrow();
    expect(() => parseCron("a * * * *")).toThrow();
  });
});

describe("latestSlot", () => {
  it("тик в 04:03 — минута 04:00 сводки; минута не в будущем", () => {
    expect(latestSlot("0 4 * * *", at("2026-12-10T04:03:20Z"), 15 * 60_000)).toBe(at("2026-12-10T04:00:00Z"));
    expect(latestSlot("0 4 * * *", at("2026-12-10T03:59:59Z"), 15 * 60_000)).toBeNull();
  });

  it("тика не было дольше окна догона — минуту не догоняем", () => {
    expect(latestSlot("0 4 * * *", at("2026-12-10T04:20:00Z"), 15 * 60_000)).toBeNull();
    expect(latestSlot("0 4 * * *", at("2026-12-10T05:50:00Z"), 2 * 3600_000)).toBe(at("2026-12-10T04:00:00Z"));
  });

  it("*/5: ближайшая прошедшая пятиминутка", () => {
    expect(latestSlot("*/5 * * * *", at("2026-12-10T10:07:59Z"), 10 * 60_000)).toBe(at("2026-12-10T10:05:00Z"));
  });
});
