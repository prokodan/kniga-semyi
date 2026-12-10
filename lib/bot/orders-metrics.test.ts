import { describe, expect, it } from "vitest";
import type { ProductMetrics } from "@/lib/analytics/metrics";
import { evaluateAlerts } from "./alerts";
import { averageBookPriceKzt, ordersLine, withOrderFunnel } from "./orders-metrics";
import { funnelTable, unitAlarm, unitText } from "./product";

const line = (sku: string, totalKzt: number, creditKzt = 0) => ({ sku, totalKzt, creditKzt });
const base = { now: new Date("2026-12-10T10:00:00Z"), limitCfg: { dbBytes: 1, storageBytes: 1 } };

describe("Т3: воронка «оплачено» из orders", () => {
  const m = { funnel: { created: 10, paywall: 4, paid: 1 } } as unknown as ProductMetrics;
  it("подменяет paid и не даёт paywall стать меньше paid", () => {
    expect(withOrderFunnel(m, 3).funnel).toMatchObject({ paywall: 4, paid: 3 });
    expect(withOrderFunnel(m, 6).funnel).toMatchObject({ paywall: 6, paid: 6 });
    expect(withOrderFunnel(m, -2).funnel.paid).toBe(0);
  });
});

describe("Т3: средняя цена книги по заказам", () => {
  it("меньше K_MIN покупок — null (откат на константу)", () => {
    expect(averageBookPriceKzt([line("book.digital.standard", 14_900), line("book.digital.short", 9_900)])).toBeNull();
  });
  it("считает только цифру без зачёта: печать и доплаты не в счёт", () => {
    const lines = [
      line("book.digital.standard", 14_900),
      line("book.digital.standard", 12_900),
      line("book.digital.short", 10_000),
      line("book.print.1", 25_000),
      line("book.digital.full", 2_000, 12_900),
    ];
    expect(averageBookPriceKzt(lines)).toBe(Math.round((14_900 + 12_900 + 10_000) / 3));
  });
});

describe("Т3: /unit использует цену из заказов", () => {
  const books = [0.3, 0.4, 3].map((usd, i) => ({ at: `2026-12-0${i + 1}T00:00:00Z`, usd }) as never);
  it("порог тревоги считается от переданной цены", () => {
    expect(unitAlarm(books, 0.05, 14_900)!.limitUsd).toBeCloseTo((14_900 * 0.05) / 480);
    expect(unitAlarm(books, 0.05, 30_000)!.limitUsd).toBeCloseTo((30_000 * 0.05) / 480);
  });
  it("в шапке — «средняя цена по заказам», а без цены — «Стандарт»", () => {
    const w = { from: new Date("2026-12-01"), to: new Date("2026-12-08") } as never;
    expect(unitText({ period: "week", window: w, books: [], buckets: [], priceKzt: 13_500 })).toContain("Средняя цена книги по заказам: 13");
    expect(unitText({ period: "week", window: w, books: [], buckets: [] })).toContain("Цена «Стандарт»");
  });
});

describe("Т3: тревога о зависших платежах", () => {
  it("критичная, с числом и возрастом, без идентификаторов", () => {
    const a = evaluateAlerts({ ...base, payments: { count: 2, oldestMin: 95 } }).find((x) => x.key === "payments_stuck");
    expect(a?.critical).toBe(true);
    expect(a?.text).toContain("<b>2</b>");
    expect(a?.text).toContain("95 мин");
  });
  it("молчит, когда нечего показывать или флаг выключен", () => {
    expect(evaluateAlerts({ ...base, payments: { count: 0, oldestMin: null } }).some((x) => x.key === "payments_stuck")).toBe(false);
    expect(evaluateAlerts({ ...base, payments: null }).some((x) => x.key === "payments_stuck")).toBe(false);
    expect(evaluateAlerts(base).some((x) => x.key === "payments_stuck")).toBe(false);
  });
});

describe("Т3: ops.payments / unitPrice на хранилище заказов", () => {
  const mk = async () => {
    const { MemoryPaymentsStore } = await import("@/lib/payments/store");
    const { createOps } = await import("./ops");
    const store = new MemoryPaymentsStore();
    const now = new Date();
    const old = (min: number) => new Date(now.getTime() - min * 60_000).toISOString();
    const o = (key: string, status: "pending" | "paid", age: number) =>
      store.insertOrder({ family_id: "f1", mode: "demo", items: [], amount_kzt: 1, discount_kzt: 0, price_version: "v", discount_rule: null, provider: "demo", idempotency_key: key, status, created_at: old(age) });
    await o("a", "pending", 90);
    await o("b", "pending", 10);
    await o("c", "paid", 300);
    return { now, ops: (on: boolean) => createOps({} as never, null, { payments: () => (on ? store : null) }) };
  };
  it("считает только зависшие дольше порога и без идентификаторов", async () => {
    const { now, ops } = await mk();
    const r = await ops(true).payments!(now);
    expect(r).toEqual({ count: 1, oldestMin: 90 });
  });
  it("флаг выключен — null", async () => {
    const { now, ops } = await mk();
    expect(await ops(false).payments!(now)).toBeNull();
    expect(await ops(false).unitPrice!({ from: now, to: now } as never, now)).toBeNull();
  });
});

describe("S3d (#985, #1000): воронка — только живые деньги; демо отдельной строкой", () => {
  const m = { funnel: { created: 10, paywall: 4, paid: 3 } } as unknown as ProductMetrics;
  const orders = { demoFamilies: 5, live: { orders: 4, kzt: 59_600 }, demo: { orders: 7, kzt: 98_000 } };
  it("paid — живые семьи; строка оплат: живые и демо раздельно, демо в воронку не входит", () => {
    const x = withOrderFunnel(m, 1, orders);
    expect(x.funnel.paid).toBe(1);
    expect(x.orders).toEqual(orders);
    const line = ordersLine(x)!;
    expect(line).toMatch(/живые 4 · 59\s600 ₸/);
    expect(line).toMatch(/\n🧪 демо: 7 · 98\s000 ₸/); // Ф1: демо — отдельной строкой
    expect(line.split("\n")[0]).not.toContain("демо");
    expect(line).toContain("демо-семей с книгой в когорте: 5");
    expect(ordersLine(m)).toBeNull();
  });
  it("меньше K_MIN заказов — «<3» без суммы (по одной покупке видна семья)", () => {
    const line = ordersLine(withOrderFunnel(m, 0, { demoFamilies: 1, live: { orders: 1, kzt: 14_900 }, demo: { orders: 0, kzt: 0 } }))!;
    expect(line).toContain("живые &lt;3");
    expect(line).not.toContain("14");
    expect(line).toContain("демо: 0");
  });
  it("строка попадает в /funnel и в блок «Продукт»", () => {
    const full = { ...withOrderFunnel(m, 1, orders), funnel: { created: 10, consent: 8, first_story: 7, roots: 5, paywall: 4, paid: 1, recorded: 1, pdf: 1 } } as ProductMetrics;
    expect(funnelTable(full).join("\n")).toContain("💳 Оплаты: живые 4");
  });
});
