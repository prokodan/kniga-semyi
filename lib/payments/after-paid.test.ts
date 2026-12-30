// S3d (#985, #995, #1000): после оплаты — событие order_paid (обезличенно), чек и строка в бот — только живые деньги.
import { describe, expect, it } from "vitest";
import { cleanProps } from "@/lib/analytics/props";
import { render } from "@/lib/mail/port";
import { afterPaid, orderPaidProps, paidPingText, receiptParams } from "./after-paid";
import type { OrderRow } from "./store";

const FAM = "11111111-1111-4111-8111-111111111111";
const order = (o: Partial<OrderRow> = {}): OrderRow => ({
  id: "22222222-2222-4222-8222-222222222222",
  number: 1042,
  family_id: FAM,
  account_id: null,
  org_ref: null,
  mode: "live",
  status: "paid",
  items: [
    { sku: "book.print.standard", title: "Печатная · Стандарт", unitKzt: 39_900, discountKzt: 14_900, totalKzt: 25_000, rule: "print_credit", creditKzt: 14_900 },
    { sku: "extra.tale2", title: "Сказка", unitKzt: 6_900, discountKzt: 0, totalKzt: 6_900, rule: null },
  ],
  amount_kzt: 31_900,
  refunded_kzt: 0,
  discount_kzt: 14_900,
  currency: "KZT",
  price_version: "2026-12-05",
  discount_rule: "community:akcc",
  provider: "demo",
  provider_ref: "demo_x",
  idempotency_key: "k-1",
  created_at: "2026-12-10T10:00:00.000Z",
  updated_at: "2026-12-10T10:00:00.000Z",
  paid_at: "2026-12-10T10:01:00.000Z",
  refunded_at: null,
  open_key: null,
  print_stage: null,
  print_stage_at: null,
  refund_requested_at: null,
  refund_request_reason: null,
  ...o,
});

function sinks() {
  const calls: { track: Record<string, unknown>[]; mail: unknown[]; ping: string[] } = { track: [], mail: [], ping: [] };
  return {
    calls,
    s: {
      track: async (p: Record<string, string | number>) => void calls.track.push(p),
      mailReceipt: async (p: unknown) => void calls.mail.push(p),
      ping: async (t: string) => void calls.ping.push(t),
    },
  };
}

describe("order_paid: свойства события", () => {
  it("SKU книги, суммы, режим и правило — коды и числа; переживают cleanProps целиком; без id и имён", () => {
    const p = orderPaidProps(order());
    expect(p).toEqual({ sku: "book.print.standard", amount_kzt: 31_900, discount_kzt: 14_900, lines: 2, mode: "live", rule: "community_akcc" });
    expect(cleanProps(p)).toEqual(p);
    expect(JSON.stringify(p)).not.toContain(FAM.slice(0, 8));
    expect(orderPaidProps(order({ items: [{ sku: "extra.tale2", title: "Сказка", unitKzt: 6_900, discountKzt: 0, totalKzt: 6_900, rule: null }], discount_rule: null })).sku).toBe("extra.tale2");
  });
});

describe("после оплаты", () => {
  it("живой заказ: событие, чек владельцу (шаблон receipt) и строка в бот — без семьи", async () => {
    const { calls, s } = sinks();
    await afterPaid(order(), s);
    expect(calls.track).toHaveLength(1);
    expect(calls.mail).toEqual([receiptParams(order())]);
    // Х-финал (#1650): у строки чека — SKU заказа, чтобы письмо назвало позицию на языке получателя
    expect(receiptParams(order()).lines.every((l) => typeof l.sku === "string" && l.sku.length > 0)).toBe(true);
    const r = render("receipt", receiptParams(order()));
    expect(r.subject).toContain("1042");
    expect(r.text).toContain("10.12.2026");
    // #1960: позиция — по полной цене, ниже один раз скидка: 39 900 + 6 900 − 14 900 = 31 900
    expect(r.text).toMatch(/Печатная · Стандарт — 39\s900\s₸/);
    expect(r.text).toMatch(/−14\s900\s₸/);
    expect(r.text).toMatch(/Итого: 31\s900\s₸/);
    expect(calls.ping).toEqual([paidPingText(order())]);
    expect(calls.ping[0]).toContain("№ 1042");
    expect(calls.ping[0]).not.toContain(FAM.slice(0, 8));
  });

  it("демо: только событие (режим demo) — ни чека, ни строки в бот", async () => {
    const { calls, s } = sinks();
    await afterPaid(order({ mode: "demo" }), s);
    expect(calls.track).toEqual([expect.objectContaining({ mode: "demo" })]);
    expect(calls.mail).toEqual([]);
    expect(calls.ping).toEqual([]);
  });

  it("сбой одного шага не мешает другим и не бросает", async () => {
    const { calls, s } = sinks();
    await expect(afterPaid(order(), { ...s, track: async () => Promise.reject(new Error("db")) })).resolves.toBeUndefined();
    expect(calls.mail).toHaveLength(1);
    expect(calls.ping).toHaveLength(1);
  });
});
