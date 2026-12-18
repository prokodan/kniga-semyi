import { describe, expect, it } from "vitest";
import { makeT } from "@/lib/i18n/translate";
import { deviceText, sessionLine, whenText } from "./sessions";

const t = makeT("ru");
const whenRu = (iso: string, now: Date) => whenText(t, "ru", iso, now);
const deviceRu = (d: string | null) => deviceText(t, d);
const line = (s: { createdAt: string; lastSeenAt: string | null }, now: Date) => sessionLine(t, "ru", s, now);

// 10 декабря 2026, 12:00 по Алматы (UTC+5)
const NOW = new Date("2026-12-10T07:00:00Z");

describe("подписи «Моих сессий»", () => {
  it("сегодня / вчера / дата / дата с годом — по поясу Алматы", () => {
    expect(whenRu("2026-12-10T01:00:00Z", NOW)).toBe("сегодня");
    expect(whenRu("2026-12-09T20:00:00Z", NOW)).toBe("сегодня"); // 01:00 10 декабря по Алматы
    expect(whenRu("2026-12-09T05:00:00Z", NOW)).toBe("вчера");
    expect(whenRu("2026-12-03T05:00:00Z", NOW)).toBe("3 декабря");
    expect(whenRu("2025-12-03T05:00:00Z", NOW)).toBe("3 декабря 2025");
  });

  it("устройство: метка или нейтральное слово", () => {
    expect(deviceRu("iPhone · Safari")).toBe("iPhone · Safari");
    expect(deviceRu(null)).toBe("Устройство");
    expect(deviceRu("  ")).toBe("Устройство");
  });

  it("строка сессии: вошли, были", () => {
    expect(line({ createdAt: "2026-12-03T05:00:00Z", lastSeenAt: null }, NOW)).toBe("вошли 3 декабря");
    expect(line({ createdAt: "2026-12-03T05:00:00Z", lastSeenAt: "2026-12-10T05:00:00Z" }, NOW)).toBe("вошли 3 декабря, были сегодня");
    expect(line({ createdAt: "2026-12-03T05:00:00Z", lastSeenAt: "2026-12-03T09:00:00Z" }, NOW)).toBe("вошли 3 декабря");
    expect(line({ createdAt: "2026-12-10T01:00:00Z", lastSeenAt: "2026-12-10T05:00:00Z" }, NOW)).toBe("вошли сегодня");
  });
});
