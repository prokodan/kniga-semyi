import "server-only";
// П1 (docs/v3/PRINT.md §6–§7): оплатили печать → заказ печати со снимком расчёта; вернули деньги → заказ печати отменён. Флаг здесь не спрашиваем:
// если семья уже заплатила по новой цене, тираж не потеряется и после выключения. Строка заказа без meta.copies — старая печать, её ведёт
// прежняя очередь оператора.
import { printOrders } from "@/lib/db/print/orders";
import { priceStore } from "@/lib/db/print/price";
import type { PrintAssignee, PrintOrderMoney, PrintOrderRow, PrintOrderStore } from "@/lib/print/orders";
import { partnerSum, profitOf, type Cost } from "@/lib/print/price/formula";
import type { PriceRuleVersion, TariffTerms } from "@/lib/print/price/settings";
import type { PriceStore, QuoteRow } from "@/lib/print/price/store";
import { COPIES_MAX, HOME_COUNTRY, kindOfSku, MAIN_ZONE, type PrintPages } from "@/lib/print/types";
import type { QuoteLine } from "./pricing";
import { orderNumberLabel, type OrderRow } from "./store";

type Desk = { orders: Pick<PrintOrderStore, "create" | "byOrder" | "get" | "move">; prices: Pick<PriceStore, "quote" | "lastQuote" | "setQuote" | "partners" | "file"> };
function desk(): Desk {
  const orders = printOrders();
  const prices = priceStore();
  if (!orders || !prices) throw new Error("хранилища печати нет");
  return { orders, prices };
}

/** Строка печати, проданная по расчёту печати. */
export const printRun = (o: Pick<OrderRow, "items">): QuoteLine | undefined => o.items.find((l) => kindOfSku(l.sku) !== null && Boolean(l.meta?.copies));

type Snapshot = { rule: PriceRuleVersion; cost: { first: Cost; copy: Cost } | null; tariff: ({ id: string; partnerId: string } & TariffTerms) | null; pages: PrintPages };

/** Расчёт заказа. Пока семья платила, его мог сменить такой же новый: та же цена — берём новый, другая — тот, по которому заплатили. */
async function quoteOf(p: Desk["prices"], line: QuoteLine, familyId: string): Promise<QuoteRow | null> {
  const q = line.meta?.quote ? await p.quote(line.meta.quote, familyId) : null;
  if (q?.status !== "replaced") return q;
  const next = await p.lastQuote({ familyId, country: q.country, zone: q.zone, kind: q.kind, copies: q.copies, typical: q.fileId === null });
  return next && next.status === "ok" && next.fileId === q.fileId && next.totalKzt === q.totalKzt ? next : q;
}

const times = (c: Cost, n: number): Cost => ({ printKzt: c.printKzt * n, packagingKzt: c.packagingKzt * n, deliveryKzt: c.deliveryKzt * n, digitalKzt: c.digitalKzt * n, vatKzt: c.vatKzt * n });
const add = (a: Cost, b: Cost): Cost => ({ printKzt: a.printKzt + b.printKzt, packagingKzt: a.packagingKzt + b.packagingKzt, deliveryKzt: a.deliveryKzt + b.deliveryKzt, digitalKzt: a.digitalKzt + b.digitalKzt, vatKzt: a.vatKzt + b.vatKzt });

/** Деньги тиража: зачёт цифры — уже полученные деньги, поэтому выручка — цена минус скидка, без зачёта. */
export function moneyOf(line: QuoteLine, q: QuoteRow): PrintOrderMoney | null {
  const s = q.snapshot as unknown as Snapshot;
  if (!s.cost || !s.rule) return null;
  const creditKzt = line.creditKzt ?? 0;
  const discountKzt = line.discountKzt - creditKzt;
  const run = add(s.cost.first, times(s.cost.copy, q.copies - 1));
  const costKzt = run.printKzt + run.packagingKzt + run.deliveryKzt + run.digitalKzt;
  const profitKzt = profitOf(line.unitKzt - discountKzt, run, s.rule);
  // у печати после цифры правило строки — «зачёт», а какая скидка легла на остаток, видно по отметкам строки
  const rule = line.rule !== "print_credit" ? line.rule : line.centerPrint ? "center_print" : line.rodCreditKzt ? "rod_credit" : discountKzt > 0 ? "code" : null;
  const paid = { priceKzt: line.unitKzt, discountKzt, creditKzt, paidKzt: line.totalKzt, costKzt, profitKzt };
  return {
    quoteId: q.id,
    tariffId: q.tariffId,
    ruleId: q.ruleId,
    ...paid,
    snapshot: { ...q.snapshot, paid: { ...paid, discountRule: discountKzt > 0 ? rule : null, feesKzt: line.unitKzt - discountKzt - costKzt - profitKzt, ...(line.totalKzt === 0 && discountKzt > 0 && !line.rodCreditKzt ? { gift: true } : {}) } },
  };
}

/** Кому: партнёр, по чьему тарифу семья видела цену. Он на паузе, файла ещё нет или книга не входит в тариф — заказ в нашей очереди. */
async function assigneeOf(p: Desk["prices"], q: QuoteRow, pages: PrintPages | null): Promise<PrintAssignee | null> {
  const t = (q.snapshot as unknown as Snapshot).tariff;
  if (!t || !pages) return null;
  if (!(await p.partners(q.country, q.kind)).some((x) => x.id === t.partnerId && x.status === "active")) return null;
  const sum = partnerSum(t, { pages, copies: q.copies, zone: q.zone });
  return sum === null ? null : { partnerId: t.partnerId, tariffId: t.id, sum, currency: t.currency, leadDays: t.leadDays };
}

/** Заказ оплачен: завести заказ печати. Повтор ничего не меняет. false — печатать нечего или заказ уже есть. */
export async function printAfterPaid(order: OrderRow, d?: Desk): Promise<boolean> {
  const line = printRun(order);
  if (!line) return false;
  const { orders, prices } = d ?? desk();
  if (await orders.byOrder(order.id)) return false;
  const q = await quoteOf(prices, line, order.family_id);
  const money = q && moneyOf(line, q);
  const file = q?.fileId ? await prices.file(order.family_id, q.fileId) : null;
  const n = Number(line.meta!.copies);
  const { created } = await orders.create({
    source: "family",
    orderId: order.id,
    demo: order.mode === "demo",
    country: q?.country ?? line.meta!.country ?? HOME_COUNTRY,
    zone: q?.zone ?? line.meta!.zone ?? MAIN_ZONE,
    kind: kindOfSku(line.sku)!,
    copies: q?.copies ?? (Number.isInteger(n) && n >= 1 && n <= COPIES_MAX ? n : 1),
    familyId: order.family_id,
    file: file ? { id: file.id, pages: file.pages.total, bw: file.pages.bw, color: file.pages.color, photo: file.pages.photo } : null,
    assign: q ? await assigneeOf(prices, q, file?.pages ?? null) : null,
    money,
  });
  if (q) await prices.setQuote(q.id, ["ok", "replaced"], "used");
  if (!money) console.error(`[print] заказ № ${orderNumberLabel(order)}: расчёт не нашёлся, заказ печати без денег`);
  return created;
}

export type PrintCancelled = "done" | "none" | "refused";
/**
 * Отменить печать этого заказа. none — отменять нечего, refused — уже печатают. Отменённый раньше — done: деньги тогда могли не вернуться,
 * и второй заход должен дойти до них.
 */
export async function cancelPrintOf(order: Pick<OrderRow, "id" | "items">, o: { side: "us" | "system"; reason: string; by: string | null; key: string }, d?: Desk): Promise<{ r: PrintCancelled; row: PrintOrderRow | null }> {
  if (!printRun(order)) return { r: "none", row: null };
  const { orders } = d ?? desk();
  const row = await orders.byOrder(order.id);
  if (!row) return { r: "none", row: null };
  if (row.status === "cancelled") return { r: "done", row };
  const m = await orders.move({ id: row.id, move: "cancel", side: o.side, key: o.key, actor: o.by, reason: o.reason });
  return m.ok ? { r: "done", row: m.order } : { r: "refused", row };
}

/** Заказы печати, которые не завелись сразу после оплаты (сбой базы): раз в сверку. Возвращает, сколько довели. */
export async function printCatchUp(orders: readonly OrderRow[]): Promise<number> {
  let n = 0;
  for (const o of orders) {
    if (!printRun(o)) continue;
    const made = await printAfterPaid(o).catch((e: unknown) => {
      console.error(`[print] сверка заказа № ${o.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
      return false;
    });
    if (made) n++;
  }
  return n;
}
