// #1960: чек сходится сам с собой — цены позиций минус скидка и зачёт равно итогу; одинаково в кабинете, «Покупках» и письме.
import { describe, expect, it } from "vitest";
import { purchaseRows } from "@/lib/account/orders";
import { receiptParams } from "./after-paid";
import { defaultPriceBook } from "./catalog";
import { quote, type QuoteInput } from "./pricing";
import { receiptOf } from "./receipt";
import type { OrderRow } from "./store";

const book = defaultPriceBook();
const row = (i: Omit<QuoteInput, "book">): OrderRow => {
  const q = quote({ book, ...i });
  return { id: "o", family_id: "f", number: 7, number_region: null, status: "paid", mode: "live", items: q.lines, amount_kzt: q.amountKzt, discount_kzt: q.discountKzt, refunded_kzt: 0, paid_at: "2026-12-25T00:00:00Z", created_at: "2026-12-25T00:00:00Z" } as unknown as OrderRow;
};
const CASES: [string, OrderRow, number, number, number][] = [
  ["печать после цифровой", row({ items: [{ sku: "book.print.standard" }], paidBooks: 1, owned: [{ sku: "book.digital.standard", book: null, paidKzt: 14_900 }] }), 39_900, 14_900, 25_000],
  ["вторая книга", row({ items: [{ sku: "book.digital.standard" }], paidBooks: 1, owned: [] }), 14_900, 2_980, 11_920],
  ["бесплатная по зачёту", row({ items: [{ sku: "extra.lang", meta: { lang: "kk" } }], paidBooks: 0, owned: [], rodCredit: { kzt: 99_000 } }), 4_900, 4_900, 0],
  ["без скидок", row({ items: [{ sku: "book.digital.standard" }], paidBooks: 0, owned: [] }), 14_900, 0, 14_900],
];

describe("чек: позиции − скидка = итог", () => {
  it.each(CASES)("%s", (_name, o, price, discount, total) => {
    const r = receiptOf(o);
    expect([r.lines.map((l) => l.priceKzt), r.discountKzt, o.amount_kzt]).toEqual([[price], discount, total]);
    // письмо и «Покупки» — те же числа
    expect(receiptParams(o)).toMatchObject({ lines: [{ amountKzt: price }], discountKzt: discount, totalKzt: total });
    expect(purchaseRows([{ family_id: "f", name: "Книга" }], new Map([["f", [o]]]))[0]).toMatchObject({ items: [{ priceKzt: price }], discountKzt: discount, amountKzt: total });
  });
  it("старый заказ без цены прайса: позиция — сколько уплачено, скидку второй раз не вычитаем", () => {
    const old = { ...CASES[0]![1], items: [{ sku: "book.print.standard", title: "Книга", totalKzt: 25_000 }] } as unknown as OrderRow;
    expect(receiptOf(old)).toEqual({ lines: [{ title: "Книга", sku: "book.print.standard", priceKzt: 25_000 }], discountKzt: 0 });
    expect(receiptOf({ items: [{ sku: "x" }], discount_kzt: 500, amount_kzt: 1_000 } as unknown as OrderRow)).toEqual({ lines: [{ title: "", sku: "x", priceKzt: null }], discountKzt: 500 });
  });
});
