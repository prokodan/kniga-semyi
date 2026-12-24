// П2 (#1055, флаг refund_second_book): «первую книгу возвращаем за вычетом скидки второй» — чистый счёт по книгам одного покупателя.
//   need — скидка «вторая книга», на которую без первой книги права больше нет: осталась ОДНА оплаченная книга, и куплена она со скидкой;
//   held — уже удержано при прошлых возвратах. need > held — вычесть разницу из возврата; need < held — вернуть лишнее.
// Осталось две книги и больше — одна из них законно «вторая», вычитать нечего; ни одной — всё удержанное возвращаем.
import { distinctBooks, type OwnedBook } from "./books";
import { isPaidStatus, NET_REFUND, type OrderRow } from "./store";

export interface BuyerFamily {
  owned: readonly OwnedBook[];
  orders: readonly OrderRow[];
}

/** Скидка «вторая книга» в действующих заказах этой книги. */
function secondDiscount(f: BuyerFamily): { kzt: number; number: number | null } {
  const hit = f.orders.filter((o) => isPaidStatus(o.status) && o.items.some((l) => l.rule === "second_book"));
  return { kzt: hit.reduce((s, o) => s + o.items.reduce((a, l) => a + (l.rule === "second_book" ? l.discountKzt : 0), 0), 0), number: hit[0]?.number ?? null };
}

/** Сколько должно быть удержано при этих оплаченных книгах и номер заказа второй книги. */
export function secondBookDebt(families: readonly BuyerFamily[]): { kzt: number; number: number | null } {
  const left = families.filter((f) => f.owned.length > 0);
  return left.reduce((n, f) => n + distinctBooks(f.owned), 0) === 1 ? secondDiscount(left[0]!) : { kzt: 0, number: null };
}

/** Заказ закрыт возвратом «за вычетом»: удержано amount − refunded. */
export const withheldOf = (o: Pick<OrderRow, "status" | "amount_kzt" | "refunded_kzt">, refunds: readonly { status: string; reason_code: string }[]): number =>
  o.status === "refunded" && refunds.some((r) => r.status === "done" && r.reason_code === NET_REFUND) ? Math.max(0, o.amount_kzt - o.refunded_kzt) : 0;
