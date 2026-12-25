// #1980: в заявке на возврат видно, что часть уже вернули. #1989: вычет за скидку второй книги и отметка — прямо в заявке.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({ unstable_rethrow: () => undefined, unstable_isUnrecognizedActionError: () => false }));
import { serverPayments } from "@/lib/payments/server";
import type { OrderRow } from "@/lib/payments/store";
import { refundQueue } from "../_lib/refund-queue";
import { RefundQueue } from "./CabinetQueue";

const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };
async function buy(familyId: string, payerBooks: number) {
  const p = serverPayments();
  const { order } = await p.createOrder({ familyId, items: [{ sku: "book.digital.standard" }], idempotencyKey: crypto.randomUUID(), payerBooks });
  const start = await p.createPayment(order, URLS);
  if (start.confirmation) await p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await p.getStatus(order.id))!;
}
const noop = async () => undefined;
async function html(o: OrderRow, reason = "changed_mind", id = o.id) {
  const rows = await refundQueue([{ order_id: id, number: o.number, family_id: o.family_id, amount_kzt: o.amount_kzt, mode: "demo", reason, requested_at: "2026-12-25T00:00:00Z" }]);
  const out = renderToStaticMarkup(createElement(RefundQueue, { refunds: rows, returnTo: "/admin/families?view=money", refundAction: noop }));
  return out.replace(/[\u00a0\u202f]/g, " ");
}

describe("заявка на возврат", () => {
  beforeEach(() => {
    vi.stubEnv("FLAGS_ON", "payments_v2,refund_second_book");
  });

  it("#1980: часть уже вернули — видно, сколько вернули и сколько осталось, и на кнопке остаток", async () => {
    const o = await buy(crypto.randomUUID(), 0);
    expect(await html(o)).toContain(">Вернуть 14 900 ₸<");
    await serverPayments().refund(o.id, "defect", 5_000, "operator:t");
    const out = await html(o);
    expect(out).toContain("Уже вернули 5 000 ₸, осталось <b>9 900 ₸</b>");
    expect(out).toContain(">Вернуть остаток 9 900 ₸<");
    expect(out).toContain('name="left" value="9900"');
  });

  it("#1989: вторая книга со скидкой — сумма, вычет, № второго заказа и отметка; двойная оплата — целиком и без отметки", async () => {
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
    await serverPayments().store.linkPayer(b, a);
    const first = await buy(a, 0);
    const second = await buy(b, 1);
    const out = await html(first);
    expect(out).toContain("Вернём 11 920 ₸, удержим 2 980 ₸");
    expect(out).toContain(`заказ № ${second.number}`);
    expect(out).toMatch(/type="checkbox"[^>]*name="net"/);
    expect(out).toContain("Скидку проверил");
    const twice = await html(first, "duplicate");
    expect(twice).toContain(">Вернуть 14 900 ₸<");
    expect(twice).not.toContain("Скидку проверил");
  });

  it("3А: очередь живёт вне «Всех семей» — ссылка на семью открывает её карточку, а не якорь на пустом месте", async () => {
    const o = await buy(crypto.randomUUID(), 0);
    expect(await html(o)).toContain(`href="/admin/families?family=${o.family_id!.slice(0, 8)}#family-${o.family_id}"`);
  });

  it("сумма не посчиталась — кнопки нет, это сказано", async () => {
    const o = await buy(crypto.randomUUID(), 0);
    const out = await html(o, "changed_mind", crypto.randomUUID());
    expect(out).toContain("не посчиталась");
    expect(out).not.toContain("Да, вернуть деньги");
  });
});
