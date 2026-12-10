import "server-only";
// S2е (флаг landing_v3): витрина цен сайта — только чтение каталога и прайса (lib/payments), ничего не продаёт.
//   payments_v2 включён → прайс из таблицы prices (loadPriceBook; нет базы или строк — зеркало миграции), состав — каталог S1а;
//   payments_v2 выключен → цены, которые сейчас берёт экран оплаты (PLANS, EXTRA_OPTIONS, SOON_EXTRAS из lib/payments/plans),
//   чтобы сайт не обещал цену, которой в оплате нет.
import { paymentsStore } from "@/lib/db/payments";
import { findSku, sellable, SKUS, SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { LANG_EXTRA_KZT } from "@/lib/payments";
import { EXTRA_OPTIONS, PLANS, SOON_EXTRAS } from "@/lib/payments/plans";
import { loadPriceBook, paymentsV2, plansFrom, soonFrom } from "@/lib/payments/server";
import type { OfferView } from "./OfferCard";

export interface SiteOffers {
  digital: OfferView[];
  print: OfferView[];
  extras: OfferView[];
  soon: OfferView[];
  /** Скидка на вторую книгу, % — только когда она действует в оплате (payments_v2) */
  secondBookPct: number | null;
}

const view = (p: { id: string; title: string; note: string; priceKzt: number }, extra: Partial<OfferView> = {}): OfferView => ({
  id: p.id,
  title: p.title,
  note: p.note,
  priceKzt: p.priceKzt,
  ...extra,
});

export async function siteOffers(): Promise<SiteOffers> {
  if (!paymentsV2()) {
    return {
      digital: PLANS.filter((p) => p.product === "digital").map((p) => view(p)),
      print: PLANS.filter((p) => p.product === "print").map((p) => view(p)),
      extras: [
        ...EXTRA_OPTIONS.map((e) => view(e)),
        view({ id: "lang", title: "Язык книги", note: "Ещё один язык книги", priceKzt: LANG_EXTRA_KZT }),
      ],
      soon: SOON_EXTRAS.map((e) => view(e, { soon: true, ...(e.per ? { per: e.per } : {}) })),
      secondBookPct: null,
    };
  }
  const book = await loadPriceBook(paymentsStore());
  const plans = plansFrom(book);
  const extras = SKUS.filter((s) => s.kind === "extra" && sellable(book, s.id)).map((s) => view({ id: s.id, title: s.title, note: s.note, priceKzt: book.amounts[s.id]! }));
  return {
    digital: plans.filter((p) => p.product === "digital").map((p) => view(p)),
    print: plans.filter((p) => p.product === "print").map((p) => view(p)),
    extras,
    soon: soonFrom(book).map((e) => view(e, { soon: true, ...(e.per ? { per: e.per } : {}) })),
    secondBookPct: findSku("book.digital.standard") ? SECOND_BOOK_PCT : null,
  };
}

/** Самая низкая цена цифровой книги — для витрины на главной; нет тарифов — null. */
export function fromPrice(offers: SiteOffers): number | null {
  const prices = offers.digital.map((o) => o.priceKzt).filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : null;
}
