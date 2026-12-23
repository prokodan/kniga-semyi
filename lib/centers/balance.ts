import "server-only";
// Баланс центра (docs/v3/CENTERS.md §8.2). ЗАГОТОВКА Ц1: файл целиком принадлежит Ц7 — там отложить, списать, вернуть и журнал.
// Сейчас работает одно правило: центр без баланса (billing = free, это АКНЦ — РД-11) начинает книгу сразу, остальные — «баланс пуст»:
// пополнить его до Ц7 нечем, а начать книгу в долг нельзя.
import type { BookPaid, OrgBilling } from "@/lib/types";
import type { DbOrTx } from "@/lib/db/sql/core";

/**
 * Отложить одну книгу. tx — транзакция создания книги (память — null); ref — «hold:<…>» журнала. null — нечего откладывать: вызывающий
 * откатывает всё. Иначе — что записать в org_books.paid.
 */
export async function holdBook(tx: DbOrTx | null, org: { id: string; billing: OrgBilling }, ref: string): Promise<BookPaid | null> {
  void tx;
  void ref;
  return org.billing === "free" ? "none" : null;
}
