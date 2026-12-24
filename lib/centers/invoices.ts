import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.3): счёт центра. Состав и цена — снимок на день счёта. Денег здесь никто не списывает: книги появятся на
// балансе, когда суперадмин отметит «Оплачено». В orders, эквайринг, метрики выручки и промокоды счета не попадают.
import { requireMoneyStore, type MoneyStore } from "@/lib/db/centers/money";
import type { CenterActor } from "@/lib/db/centers";
import { env } from "@/lib/env";
import { loadPriceBook, serverPayments } from "@/lib/payments/server";
import type { OrgInvoiceRow, OrgRow } from "@/lib/types";
import { EXTRA_SKUS, orderLines, priceList, totalOf, type ItemKey, type Order, type PriceItem } from "./prices";

/** Реквизиты для счёта (CENTER_INVOICE_LEGAL). Их нет, пока нет юрлица, — тогда счёт демонстрационный. */
export const invoiceLegal = (): string | null => env.centerInvoiceLegal() ?? null;

/** Прайс центра; не прочитался или пуст — null: «Цены сейчас недоступны». */
export async function centerPrices(orgId: string, d: { store?: MoneyStore; now?: Date } = {}): Promise<PriceItem[] | null> {
  try {
    const now = d.now ?? new Date();
    const [rows, book] = await Promise.all([(d.store ?? requireMoneyStore()).prices(orgId, now.toISOString()), loadPriceBook(serverPayments().store, now)]);
    return rows.length ? priceList(rows, Object.fromEntries(EXTRA_SKUS.map((s) => [s, book.amounts[s]]))) : null;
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
): Promise<{ r: IssueNote; invoice?: OrgInvoiceRow }> {
  if (org.billing === "free") return { r: "free" };
  const store = d.store ?? requireMoneyStore();
  const items = await centerPrices(org.id, { store });
  if (!items) return { r: "no_prices" };
  const lines = orderLines(items, i.order, i.title);
  if (!lines) return { r: "bad_qty" };
  const totalKzt = totalOf(lines);
  if (i.seen !== null && i.seen !== totalKzt) return { r: "changed" };
  const invoice = await store.createInvoice(org.id, { lines, totalKzt, demo: !invoiceLegal(), idem: `${org.id}:${i.key}`, by: i.by }, actor);
  return invoice ? { r: "issued", invoice } : { r: "closed" };
}
