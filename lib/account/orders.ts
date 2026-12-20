// А-шапка (#1663, флаг account_nav): «Покупки» (/account/orders) — заказы всех книг аккаунта одной лентой. Чистые функции:
// какие заказы показываем, порядок, можно ли отправить чек повторно. Какие книги сюда попадают (право pay) решает lib/authz
// на странице; здесь — только уже разрешённые книги.
import { orderNumberLabel, type OrderRow } from "@/lib/payments/store";

/** Показываем только деньги, которые прошли: оплачено, частично или целиком возвращено. Открытые и неудачные — нет. */
export const SHOWN_STATUSES = ["paid", "partially_refunded", "refunded"] as const;
export type ShownStatus = (typeof SHOWN_STATUSES)[number];

export interface PurchaseRow {
  familyId: string;
  bookName: string;
  orderId: string;
  /** № заказа с префиксом региона («KZ1-12» / «12») */
  ref: string;
  /** когда оплачен (для старых без paid_at — когда создан) */
  at: string;
  paid: boolean;
  status: ShownStatus;
  items: { title: string | null; totalKzt: number | null }[];
  amountKzt: number;
  discountKzt: number;
  refundedKzt: number;
  demo: boolean;
}

const isShown = (s: string): s is ShownStatus => (SHOWN_STATUSES as readonly string[]).includes(s);

type OrderLike = Pick<OrderRow, "id" | "number" | "number_region" | "status" | "mode" | "items" | "amount_kzt" | "discount_kzt" | "refunded_kzt" | "paid_at" | "created_at">;

/** Лента покупок: книги → их заказы (только SHOWN_STATUSES), новые сверху; при равной дате — больший № выше. */
export function purchaseRows(books: readonly { family_id: string; name: string }[], ordersOf: ReadonlyMap<string, readonly OrderLike[]>): PurchaseRow[] {
  const rows: PurchaseRow[] = [];
  for (const b of books) {
    for (const o of ordersOf.get(b.family_id) ?? []) {
      if (!isShown(o.status)) continue;
      rows.push({
        familyId: b.family_id,
        bookName: b.name,
        orderId: o.id,
        ref: orderNumberLabel(o),
        at: o.paid_at ?? o.created_at,
        paid: Boolean(o.paid_at),
        status: o.status,
        items: (o.items ?? []).map((l) => ({ title: l.title?.trim() || null, totalKzt: typeof l.totalKzt === "number" ? l.totalKzt : null })),
        amountKzt: o.amount_kzt,
        discountKzt: o.discount_kzt,
        refundedKzt: o.refunded_kzt ?? 0,
        demo: o.mode === "demo",
      });
    }
  }
  return rows.sort((a, b) => b.at.localeCompare(a.at) || b.ref.localeCompare(a.ref, "ru", { numeric: true }));
}

/** Чек повторно — только настоящим деньгам (живые и промокод, как письмо после оплаты); демо-оплата чеком не является. */
export function receiptResendable(o: Pick<OrderRow, "status" | "mode">): boolean {
  return isShown(o.status) && o.mode !== "demo";
}
