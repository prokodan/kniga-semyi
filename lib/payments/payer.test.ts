// #997 (флаг payments_v2): «вторая книга −20 %» для новой книги ещё одного родственника — связь с плательщиком и цена.
// Сервер без базы (память процесса): тот же путь, что у POST /api/families (payer) и POST /api/checkout.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { memoryPaymentsStore } from "@/lib/db/payments";
import { linkPayer, paidBooksCount, payerBooksOf, serverPayments } from "./server";

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "payments_v2");
});

const fam = () => crypto.randomUUID();
const items = [{ sku: "book.digital.standard" }];

async function buyBook(familyId: string, its: { sku: string; meta?: Record<string, string> }[] = items) {
  const p = serverPayments();
  const r = await p.createOrder({ familyId, items: its, idempotencyKey: `t-${crypto.randomUUID()}` });
  const start = await p.createPayment(r.order, { returnUrl: "http://x/", failUrl: "http://x/", resultUrl: "http://x/" });
  await p.handleWebhook(r.order.provider, start.confirmation!.rawBody, start.confirmation!.signature);
  return r.order;
}

describe("#997 книга для ещё одного родственника", () => {
  it("без связи книги плательщика не считаются; после оплаты первой книги вторая — −20 %", async () => {
    const payer = fam();
    const kid = fam();
    await buyBook(payer);
    expect(await payerBooksOf(kid)).toBe(0);
    expect((await serverPayments().preview({ familyId: kid, items })).amountKzt).toBe(14_900);

    expect(await linkPayer(kid, payer)).toBe(true);
    expect(await payerBooksOf(kid)).toBe(1);
    expect(await paidBooksCount(kid)).toBe(1);
    expect((await serverPayments().preview({ familyId: kid, items, payerBooks: await payerBooksOf(kid) })).amountKzt).toBe(11_920);
  });

  it("плательщик ещё не платил — скидки нет; третья книга — тоже без скидки (второй считаются книги плательщика и его семей)", async () => {
    const payer = fam();
    const b = fam();
    const c = fam();
    await linkPayer(b, payer);
    await linkPayer(c, payer);
    expect(await payerBooksOf(b)).toBe(0);
    await buyBook(payer);
    await buyBook(b);
    expect(await payerBooksOf(c)).toBe(2); // книга плательщика и книга семьи b
    expect((await serverPayments().preview({ familyId: c, items, payerBooks: await payerBooksOf(c) })).amountKzt).toBe(14_900);
  });

  it("Т7а (#1015 п. 1): первая книга возвращена — «вторая книга −20 %» не даётся (плательщик и другой рассказчик той же семьи)", async () => {
    const payer = fam();
    const kid = fam();
    await linkPayer(kid, payer);
    const first = await buyBook(payer);
    expect((await serverPayments().preview({ familyId: kid, items, payerBooks: await payerBooksOf(kid) })).rule).toBe("second_book");
    await serverPayments().refund(first.id, "family_request");
    expect(await payerBooksOf(kid)).toBe(0);
    expect(await paidBooksCount(kid)).toBe(0);
    const q = await serverPayments().preview({ familyId: kid, items, payerBooks: await payerBooksOf(kid) });
    expect(q).toMatchObject({ amountKzt: 14_900, rule: null });

    // та же семья: книга рассказчика A возвращена → книга рассказчика B без скидки
    const one = fam();
    const a = await buyBook(one, [{ sku: "book.digital.standard", meta: { storyteller: "st-a" } }]);
    expect((await serverPayments().preview({ familyId: one, items: [{ sku: "book.digital.standard", meta: { storyteller: "st-b" } }] })).amountKzt).toBe(11_920);
    await serverPayments().refund(a.id, "family_request");
    expect((await serverPayments().preview({ familyId: one, items: [{ sku: "book.digital.standard", meta: { storyteller: "st-b" } }] })).amountKzt).toBe(14_900);
  });

  it("без флага payments_v2 связь не пишется", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const kid = fam();
    expect(await linkPayer(kid, fam())).toBe(false);
    expect(await memoryPaymentsStore().payerGroup(kid)).toEqual([]);
  });
});
