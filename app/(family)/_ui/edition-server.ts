import "server-only";
// В1d (флаг book_editions): положение семьи по версиям книги для экранов — включён ли режим версий, текущая версия, оплачена ли
// печать (#1491: после печати апгрейда нет) и цены версий из каталога. Режим версий — флаг book_editions, оплата v2 и книга
// «с версией или ещё не куплена» (lib/payments/books.ts usesEditions): семья, оплатившая книгу без версии до флага, — null,
// экраны как сейчас, байт в байт. Сбой чтения покупок или цен — null (прежний экран), а не ошибка страницы.
import { editionOfOwned, isPrintSku, usesEditions, type OwnedBook } from "@/lib/payments/books";
import { loadPriceBook, ownedBooks, paymentsV2, serverPayments } from "@/lib/payments/server";
import { flag } from "@/lib/flags";
import { bookPhotosOn } from "@/lib/photos/on";
import { editionPrices, upgradedFromOf, type EditionSituation } from "@/components/edition/edition-view";

export interface FamilyEditionState extends EditionSituation {
  owned: OwnedBook[];
}

export function editionsOn(family: { id: string; labs?: readonly string[] | null }): boolean {
  return paymentsV2() && flag("book_editions", { familyId: family.id, labs: family.labs ?? null });
}

/** Положение семьи по версиям; режим версий выключен или книга куплена без версии — null. */
export async function familyEditionState(
  family: { id: string; labs?: readonly string[] | null },
  owned?: OwnedBook[],
): Promise<FamilyEditionState | null> {
  if (!editionsOn(family)) return null;
  try {
    const [books, priceBook] = await Promise.all([owned ? Promise.resolve(owned) : ownedBooks(family.id), loadPriceBook(serverPayments().store)]);
    if (!usesEditions(books)) return null;
    const current = editionOfOwned(books);
    return {
      owned: books,
      current,
      from: upgradedFromOf(books, current),
      printPaid: books.some((b) => b.book === null && isPrintSku(b.sku)),
      prices: editionPrices(priceBook.amounts),
      // П2 (#1600): «Рецепт семьи» в составе версий — только когда рецепт у семьи включён
      recipe: flag("family_recipe", { familyId: family.id, labs: family.labs ?? null }),
      photos: bookPhotosOn({ familyId: family.id, labs: family.labs ?? null }),
    };
  } catch (e) {
    console.warn("[editions] положение семьи:", e instanceof Error ? e.message : e);
    return null;
  }
}
