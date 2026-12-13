import "server-only";
// Д2a (#1196, флаг design_v3): цена «книга от …» на главной v3 — самая низкая цена книги из каталога lib/payments/catalog.ts.
// Прайс: payments_v2 включён — таблица prices (loadPriceBook; нет базы — зеркало каталога), выключен — зеркало каталога
// DEFAULT_PRICES. Ничего не продаёт, только читает.
import { paymentsStore } from "@/lib/db/payments";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { loadPriceBook, paymentsV2 } from "@/lib/payments/server";
import { minBookKzt } from "./home-v3";

export async function homeBookFromKzt(): Promise<number | null> {
  const book = paymentsV2() ? await loadPriceBook(paymentsStore()) : defaultPriceBook();
  return minBookKzt(book);
}
