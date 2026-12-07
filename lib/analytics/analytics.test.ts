// P1b: чистые части аналитики — окна по Алматы, периоды /unit, перцентили, props событий, платформа по user-agent.
import { describe, expect, it } from "vitest";
import { normalizeMetrics, percentile, unitStats } from "./metrics";
import { dayStart, fullWeek, lastDays, monthStart, parseUnitPeriod, quarterStart, today, unitWindow, weekStart, yearStart, yesterday } from "./periods";
import { cleanProps, platformOf } from "./props";

const iso = (d: Date) => d.toISOString();

describe("границы суток и недель по Алматы (UTC+5)", () => {
  it("23:30 Алматы — ещё тот же день; 00:30 — уже следующий", () => {
    expect(iso(dayStart(new Date("2026-12-07T18:30:00Z")))).toBe("2026-12-06T19:00:00.000Z"); // 07.12 23:30 Алматы
    expect(iso(dayStart(new Date("2026-12-07T19:30:00Z")))).toBe("2026-12-07T19:00:00.000Z"); // 08.12 00:30 Алматы
    expect(iso(dayStart(new Date("2026-12-07T18:59:59Z")))).toBe("2026-12-06T19:00:00.000Z");
  });

  it("сегодня / вчера / последние 7 суток", () => {
    const now = new Date("2026-12-07T05:00:00Z");
    expect(today(now)).toEqual({ from: new Date("2026-12-06T19:00:00Z"), to: new Date("2026-12-07T19:00:00Z") });
    expect(yesterday(now)).toEqual({ from: new Date("2026-12-05T19:00:00Z"), to: new Date("2026-12-06T19:00:00Z") });
    expect(lastDays(now, 7)).toEqual({ from: new Date("2026-11-29T19:00:00Z"), to: new Date("2026-12-06T19:00:00Z") });
  });

  it("неделя с понедельника; в понедельник 09:00 прошлая неделя — пн–вс", () => {
    const mon = new Date("2026-12-07T04:00:00Z"); // пн 07.12 09:00
    expect(iso(weekStart(mon))).toBe("2026-12-06T19:00:00.000Z");
    expect(fullWeek(mon)).toEqual({ from: new Date("2026-11-29T19:00:00Z"), to: new Date("2026-12-06T19:00:00Z") });
    const sun = new Date("2026-12-13T18:00:00Z"); // вс 13.12 23:00
    expect(iso(weekStart(sun))).toBe("2026-12-06T19:00:00.000Z");
    expect(iso(weekStart(new Date("2026-12-13T19:00:00Z")))).toBe("2026-12-13T19:00:00.000Z"); // пн 14.12 00:00
  });

  it("месяц, квартал и год по Алматы: 31.12 22:00 UTC — уже январь", () => {
    const ny = new Date("2026-12-31T19:30:00Z"); // 01.01.2027 00:30 Алматы
    expect(iso(monthStart(ny))).toBe("2026-12-31T19:00:00.000Z");
    expect(iso(quarterStart(ny))).toBe("2026-12-31T19:00:00.000Z");
    expect(iso(yearStart(ny))).toBe("2026-12-31T19:00:00.000Z");
    expect(iso(quarterStart(new Date("2026-12-07T05:00:00Z")))).toBe("2026-09-30T19:00:00.000Z");
    expect(iso(monthStart(new Date("2026-03-10T00:00:00Z"), 1))).toBe("2026-01-31T19:00:00.000Z");
  });
});

describe("периоды /unit", () => {
  const now = new Date("2026-12-07T05:00:00Z"); // пн 07.12 10:00 Алматы

  it("аргумент: пусто → месяц; синонимы; непонятное → null", () => {
    expect(parseUnitPeriod(undefined)).toBe("month");
    expect(parseUnitPeriod("week")).toBe("week");
    expect(parseUnitPeriod("Квартал")).toBe("quarter");
    expect(parseUnitPeriod("y")).toBe("year");
    expect(parseUnitPeriod("вчера")).toBeNull();
  });

  it("день — без разбивки; неделя — по дням; месяц — по неделям пн–вс; квартал и год — по месяцам", () => {
    expect(unitWindow("day", now).buckets).toEqual([]);
    const w = unitWindow("week", now);
    expect(w.window.from).toEqual(new Date("2026-12-06T19:00:00Z"));
    expect(w.buckets.map((b) => b.label)).toEqual(["07.12"]);
    const m = unitWindow("month", now);
    expect(m.buckets.map((b) => b.label)).toEqual(["01.12–06.12", "07.12"]);
    expect(m.buckets[0]!.to).toEqual(new Date("2026-12-06T19:00:00Z"));
    expect(unitWindow("quarter", now).buckets.map((b) => b.label)).toEqual(["окт", "ноя", "дек"]);
    expect(unitWindow("year", now).buckets).toHaveLength(12);
    const end = unitWindow("month", new Date("2026-11-30T12:00:00Z")).buckets.map((b) => b.label);
    expect(end).toEqual(["01.11", "02.11–08.11", "09.11–15.11", "16.11–22.11", "23.11–29.11", "30.11"]);
  });
});

describe("статистика", () => {
  it("перцентиль как percentile_cont", () => {
    expect(percentile([], 0.5)).toBeNull();
    expect(percentile([5], 0.9)).toBe(5);
    expect(percentile([0.2, 0.3, 0.4, 0.5, 2.5], 0.5)).toBe(0.4);
    expect(percentile([0.2, 0.3, 0.4, 0.5, 2.5], 0.9)).toBeCloseTo(1.7);
    expect(percentile([600, 200], 0.9)).toBe(560);
  });

  it("unitStats: n, медиана, p90, максимум, сумма", () => {
    expect(unitStats([])).toEqual({ n: 0, p50: null, p90: null, max: null, totalUsd: 0 });
    expect(unitStats([{ at: "x", usd: 1 }, { at: "y", usd: 3 }])).toEqual({ n: 2, p50: 2, p90: 2.8, max: 3, totalUsd: 4 });
  });

  it("normalizeMetrics: numeric строкой → число, пустой ответ → нули", () => {
    const m = normalizeMetrics({ activity: { voice_min: "12.5" }, quality: { story_sec: { n: 2, p50: "95", p90: null } } });
    expect(m.activity.voice_min).toBe(12.5);
    expect(m.quality.story_sec).toEqual({ n: 2, p50: 95, p90: null, from_events: 0 });
    expect(normalizeMetrics(null).funnel).toEqual({ created: 0, consent: 0, first_story: 0, roots: 0, paywall: 0, paid: 0, recorded: 0, pdf: 0 });
  });
});

describe("события: props и платформа", () => {
  it("cleanProps: только числа, да / нет и короткие коды; текст и имена выбрасываются", () => {
    expect(cleanProps({ platform: "iphone", sec: 1.234, followup: false, text: "Бабушка родилась в Уштобе", name: "Пак", id: "3f2b8c1e-9d4a-4e6b-8a1f-7c5d2e9b0a11", n: Infinity, "Bad Key": 1 })).toEqual({
      platform: "iphone",
      sec: 1.23,
      followup: false,
    });
  });

  it("platformOf: iPhone / Android / прочее", () => {
    expect(platformOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15")).toBe("iphone");
    expect(platformOf("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131 Mobile")).toBe("android");
    expect(platformOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15")).toBe("other");
    expect(platformOf(null)).toBe("other");
  });
});
