import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.3): счёт центра. Состав и цена — снимок на день счёта. Денег здесь никто не списывает: книги появятся на
// балансе, когда суперадмин отметит «Оплачено». В orders, эквайринг, метрики выручки и промокоды счета не попадают.
import { requireMoneyStore, type MoneyStore } from "@/lib/db/centers/money";
import type { CenterActor } from "@/lib/db/centers";
import { env } from "@/lib/env";
import { loadPriceBook, serverPayments } from "@/lib/payments/server";
import type { OrgInvoiceRow, OrgRow } from "@/lib/types";
import { printableBook } from "./print";
import { packageRows } from "./print-package";
import { PRINT_ADD_SKU, paidForBook, printAddOf, type PrintAdd } from "./print-add";
import { EXTRA_SKUS, orderLines, priceList, totalOf, type ItemKey, type Order, type PriceItem } from "./prices";

/** Реквизиты для счёта (CENTER_INVOICE_LEGAL). Их нет, пока нет юрлица, — тогда счёт демонстрационный. */
export const invoiceLegal = (): string | null => env.centerInvoiceLegal() ?? null;

/** Прайс центра; не прочитался или пуст — null: «Цены сейчас недоступны». */
export async function centerPrices(orgId: string, d: { store?: MoneyStore; now?: Date } = {}): Promise<PriceItem[] | null> {
  try {
    const now = d.now ?? new Date();
    const [rows, book] = await Promise.all([(d.store ?? requireMoneyStore()).prices(orgId, now.toISOString()), loadPriceBook(serverPayments().store, now)]);
    return rows.length ? priceList(await packageRows(orgId, rows), Object.fromEntries(EXTRA_SKUS.map((s) => [s, book.amounts[s]]))) : null;
  } catch (e) {
    console.error("[centers] прайс:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export type IssueNote = "issued" | "no_prices" | "bad_qty" | "closed" | "free" | "changed";

/**
 * Выписать счёт. seen — сумма, которую руководитель видел на экране: цена за это время поменялась — счёт не делаем, показываем новую.
 * key — ключ формы: второе нажатие вернёт тот же счёт.
 */
export async function issueInvoice(
  org: Pick<OrgRow, "id" | "billing">,
  i: { order: Order; seen: number | null; key: string; by: string | null; title: (key: ItemKey) => string },
  actor: CenterActor,
  d: { store?: MoneyStore } = {},
): Promise<{ r: IssueNote; invoice?: OrgInvoiceRow; made?: boolean }> {
  if (org.billing === "free") return { r: "free" };
  const store = d.store ?? requireMoneyStore();
  const items = await centerPrices(org.id, { store });
  if (!items) return { r: "no_prices" };
  const lines = orderLines(items, i.order, i.title);
  if (!lines) return { r: "bad_qty" };
  const totalKzt = totalOf(lines);
  if (i.seen !== null && i.seen !== totalKzt) return { r: "changed" };
  const invoice = await store.createInvoice(org.id, { lines, totalKzt, demo: !invoiceLegal(), idem: `${org.id}:${i.key}`, by: i.by }, actor);
  return invoice ? { r: "issued", invoice, made: !invoice.repeat } : { r: "closed" }; // #1935: второе нажатие — тот же счёт, письма о нём уже ушли
}

/** А2 (§8.6): чем закрыть печать книги, когда печатных на балансе нет. wait — счёт на доплату выписан и ждёт оплаты. */
export type PrintOffer = { kind: "add"; add: PrintAdd } | { kind: "wait"; invoice: OrgInvoiceRow };

/** null — доплаты нет: за книгу не платили (подарок команды), доплату уже оплатили или прайс не прочитался. Остаётся обычная покупка. */
export async function printOffer(orgId: string, bookId: string, d: { store?: MoneyStore } = {}): Promise<PrintOffer | null> {
  const store = d.store ?? requireMoneyStore();
  const invoice = (await store.invoices(orgId)).find((i) => i.status !== "cancelled" && i.lines.some((l) => l.bookId === bookId));
  if (invoice) return invoice.status === "issued" ? { kind: "wait", invoice } : null;
  const [items, ledger] = await Promise.all([centerPrices(orgId, { store }), store.bookLedger(orgId, bookId)]);
  const add = items && printAddOf(items, paidForBook(ledger, bookId, items));
  return add ? { kind: "add", add } : null;
}

/**
 * Счёт на доплату за печать этой книги. seen — сумма с экрана: изменилась — счёта нет. Второй счёт к той же книге не появится: хранилище
 * вернёт первый. made — счёт новый, о нём пишем руководителям.
 */
export async function issuePrintAdd(
  org: Pick<OrgRow, "id" | "billing">,
  i: { bookId: string; seen: number; key: string; by: string | null; title: (bookNumber: number) => string },
  actor: CenterActor,
  d: { store?: MoneyStore } = {},
): Promise<{ r: IssueNote | "gone"; invoice?: OrgInvoiceRow; made?: boolean }> {
  if (org.billing === "free") return { r: "free" };
  const store = d.store ?? requireMoneyStore();
  const book = await printableBook(org.id, i.bookId);
  if (!book) return { r: "gone" };
  const offer = await printOffer(org.id, book.id, { store });
  if (!offer) return { r: "changed" };
  if (offer.kind === "wait") return { r: "issued", invoice: offer.invoice };
  const kzt = offer.add.addKzt;
  if (i.seen !== kzt) return { r: "changed" };
  const lines = [{ sku: PRINT_ADD_SKU, title: i.title(book.number), qty: 1, unitKzt: kzt, totalKzt: kzt, bookId: book.id }];
  const invoice = await store.createInvoice(org.id, { lines, totalKzt: kzt, demo: !invoiceLegal(), idem: `${org.id}:${i.key}`, by: i.by }, actor);
  return invoice ? { r: "issued", invoice, made: !invoice.repeat } : { r: "closed" };
}
