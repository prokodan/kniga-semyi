import "server-only";
// Ц9 (docs/v3/CENTERS.md §8.5, флаг centers_v1): когда книга, оплаченная центром, считается для семьи «первой оплаченной» — и следующая
// выходит со скидкой −20 %. Одно место: по нему считают и цену (lib/payments/service.ts, server.ts), и обещание (second-book.ts).
//   • списана с баланса центра (paid = spent) — первая глава готова. Подарок, который только открыли, скидки не даёт;
//   • центр баланса не ведёт (АКНЦ) — книга уже у семьи; подарок такого центра — тоже после первой главы;
//   • книга ещё у центра — не семьи, в её счёт не идёт;
//   • семья отвязала книгу от центра: строки «чья» нет, а книга с баланса списана (lib/db/centers/money/sql.ts → charge) — считается.
import { centerStore } from "@/lib/db/centers";
import { distinctBooks, type OwnedBook } from "@/lib/payments/books";
import type { OrgBookRow } from "@/lib/types";
import { centersOn } from "./on";

type Row = Pick<OrgBookRow, "custody" | "paid" | "origin" | "first_chapter_at">;

/** Правило по строке книги; undefined — книга от центра отвязана. */
export function countsForFamily(row: Row | undefined): boolean {
  if (!row) return true;
  if (row.custody === "center" || row.custody === "closed") return false;
  if (row.paid === "spent") return true;
  if (row.paid === "held") return false;
  return row.origin !== "gift" || row.first_chapter_at !== null;
}

export async function centerBookCounts(familyId: string): Promise<boolean> {
  const store = centersOn() ? centerStore() : null;
  return store ? countsForFamily((await store.rowsOf([familyId])).get(familyId)) : true;
}

/** Сколько РАЗНЫХ книг этой семьи уже оплачено. Книг от центра нет или флаг выключен — как раньше, без похода в базу. Сбой — исключение. */
export async function countPaidBooks(familyId: string, owned: readonly OwnedBook[]): Promise<number> {
  if (!owned.some((b) => b.fromCenter) || (await centerBookCounts(familyId))) return distinctBooks(owned);
  return distinctBooks(owned.filter((b) => !b.fromCenter));
}
