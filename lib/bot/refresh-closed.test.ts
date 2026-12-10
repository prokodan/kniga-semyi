// #913: счётчик закрытий предохранителя очереди пересборки глав (app_settings.chapter_refresh_closed) в боте —
// разбор значения, строка /status и строка сводки 09:00 (только если закрывал за последние сутки). Только числа и время.
import { describe, expect, it } from "vitest";
import { CLOSED_COUNTER_KEY } from "@/lib/book/assemble/refresh-core";
import { parseRefreshClosed } from "./ops-data";
import { buildDigestV2, refreshClosedLine, statusText } from "./v2";

const NOW = new Date("2026-12-10T10:00:00Z");
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();

const status = (refreshClosed?: Parameters<typeof refreshClosedLine>[0] | null) =>
  statusText({ now: NOW, health: null, mainHead: null, queue: null, ai: null, limits: null, limitCfg: { dbBytes: 1, storageBytes: 1 }, alerts: [], lastDigestAt: null, refreshClosed });
const digest = (refreshClosed?: Parameters<typeof refreshClosedLine>[0] | null) =>
  buildDigestV2({ now: NOW, families: null, alerts: [], stats: null, balance: null, runs: [], work: [], refreshClosed });

describe("#913: ключ счётчика", () => {
  it("тот же ключ, что пишет предохранитель очереди (lib/book/assemble/refresh.ts)", () => {
    expect(CLOSED_COUNTER_KEY).toBe("chapter_refresh_closed");
  });
});

describe("#913: parseRefreshClosed", () => {
  it("значение {total, last_at} как пишет bumpCounter", () => {
    expect(parseRefreshClosed({ total: 5, last_at: "2026-12-10T08:00:00.000Z" })).toEqual({ total: 5, lastAt: "2026-12-10T08:00:00.000Z" });
    expect(parseRefreshClosed('{"total": 2, "last_at": "2026-12-10T08:00:00.000Z"}')).toEqual({ total: 2, lastAt: "2026-12-10T08:00:00.000Z" });
  });
  it("нет строки, мусор, отрицательное — 0 и без времени", () => {
    for (const v of [undefined, null, "", "не json", 7, [], {}, { total: "x" }, { total: -3 }, { total: 4, last_at: "вчера" }]) {
      const r = parseRefreshClosed(v);
      expect(r.lastAt).toBeNull();
      expect(r.total).toBe(typeof v === "object" && v !== null && "total" in v && (v as { total: unknown }).total === 4 ? 4 : 0);
    }
  });
});

describe("#913: /status", () => {
  it("закрывал недавно (< суток) — 🟠, всего и когда последний раз", () => {
    const line = refreshClosedLine({ total: 3, lastAt: hoursAgo(5) }, NOW);
    expect(line.startsWith("🟠")).toBe(true);
    expect(line).toContain("закрыл отметок <b>3</b>");
    expect(line).toContain("последний раз 5 ч назад");
  });
  it("давно — спокойная 🧹, дни; ни разу — так и сказано", () => {
    const old = refreshClosedLine({ total: 12, lastAt: hoursAgo(24 * 5) }, NOW);
    expect(old.startsWith("🧹")).toBe(true);
    expect(old).toContain("5 дн назад");
    expect(refreshClosedLine({ total: 0, lastAt: null }, NOW)).toBe("🧹 Предохранитель пересборки глав: ни разу не закрывал отметки");
  });
  it("строка есть, только если счётчик прочитался (null / не запрашивали — строки нет)", () => {
    expect(status({ total: 0, lastAt: null })).toContain("Предохранитель пересборки глав");
    expect(status(null)).not.toContain("Предохранитель");
    expect(status(undefined)).not.toContain("Предохранитель");
  });
});

describe("#913: сводка 09:00", () => {
  it("строка в блоке «Разработка», если закрывал за последние сутки", () => {
    const text = digest({ total: 3, lastAt: hoursAgo(2) });
    expect(text).toContain("<b>🛠 Разработка</b>");
    expect(text).toContain("закрыл отметок <b>3</b>, последний раз 2 ч назад — /status");
  });
  it("давно закрывал или ни разу — в сводке строки нет", () => {
    expect(digest({ total: 3, lastAt: hoursAgo(30) })).not.toContain("Предохранитель");
    expect(digest({ total: 0, lastAt: null })).not.toContain("Предохранитель");
    expect(digest(null)).not.toContain("Предохранитель");
  });
});
