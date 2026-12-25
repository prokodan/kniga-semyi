import "server-only";
// S2е (флаг landing_v3): витрина цен сайта — только чтение каталога и прайса (lib/payments), ничего не продаёт.
//   payments_v2 включён → прайс из таблицы prices (loadPriceBook; нет базы или строк — зеркало миграции), состав — каталог S1а;
//   payments_v2 выключен → цены, которые сейчас берёт экран оплаты (PLANS, EXTRA_OPTIONS, soonExtrasFor из lib/payments/plans),
//   чтобы сайт не обещал цену, которой в оплате нет.
import { paymentsStore } from "@/lib/db/payments";
import { COMMUNITY_PCT, findSku, sellable, SKUS, SECOND_BOOK_PCT } from "@/lib/payments/catalog";
import { LANG_EXTRA_KZT } from "@/lib/payments";
import { EXTRA_OPTIONS, PLANS, soonExtrasFor } from "@/lib/payments/plans";
import { loadPriceBook, paymentsV2, plansFrom, soonFrom } from "@/lib/payments/server";
import { flagFor } from "@/lib/source-flag";
import type { OfferView } from "./OfferCard";

export interface SiteOffers {
  digital: OfferView[];
  print: OfferView[];
  extras: OfferView[];
  soon: OfferView[];
  /** Подарки из каталога (не продаются): показывает только /pricing v3 (#1208) */
  gifts: OfferView[];
  /** Скидка на вторую книгу, % — только когда она действует в оплате (payments_v2) */
  secondBookPct: number | null;
  /** Скидка по коду центра или общины, % — тоже только при payments_v2 */
  communityPct: number | null;
  /** Зачёт в оплате (payments_v2): доплата за печатную «Стандарт», если цифровая «Стандарт» оплачена по полной цене */
  printTopUp: { fromTitle: string; priceKzt: number } | null;
}

function printTopUp(digital: OfferView[], print: OfferView[]): SiteOffers["printTopUp"] {
  const from = digital.find((o) => o.id === "digital-2");
  const to = print.find((o) => o.id === "print-1");
  return from && to && to.priceKzt > from.priceKzt ? { fromTitle: from.title, priceKzt: to.priceKzt - from.priceKzt } : null;
}

const view = (p: { id: string; title: string; note: string; priceKzt: number }, extra: Partial<OfferView> = {}): OfferView => ({
  id: p.id,
  title: p.title,
  note: p.note,
  priceKzt: p.priceKzt,
  ...extra,
});

/** Подарок есть в продукте при любом прайсе: название и текст — из каталога, цена 0 («В подарок»). */
const gifts = (): OfferView[] => SKUS.filter((s) => s.kind === "extra" && s.status === "gift").map((s) => view({ id: s.id, title: s.title, note: s.note, priceKzt: 0 }));

export async function siteOffers(): Promise<SiteOffers> {
  // Ф4: «Скоро» — только о том, чего ещё нет: древо уже в книге, перевод — пока выключен казахский (как в /extras).
  // Семьи на витрине нет, поэтому правило — как у семьи с сайта (источник family)
  const has = { tree: true, kk: flagFor("lang_kk", { source: "family" }) };
  if (!paymentsV2()) {
    return {
      digital: PLANS.filter((p) => p.product === "digital").map((p) => view(p)),
      print: PLANS.filter((p) => p.product === "print").map((p) => view(p)),
      extras: [
        ...EXTRA_OPTIONS.map((e) => view(e)),
        view({ id: "lang", title: "Язык книги", note: "Ещё один язык книги", priceKzt: LANG_EXTRA_KZT }),
      ],
      soon: soonExtrasFor(has).map((e) => view(e, { soon: true, ...(e.per ? { per: e.per } : {}) })),
      gifts: gifts(),
      secondBookPct: null,
      communityPct: null,
      printTopUp: null,
    };
  }
  const book = await loadPriceBook(paymentsStore());
  const plans = plansFrom(book);
  const extras = SKUS.filter((s) => s.kind === "extra" && sellable(book, s.id)).map((s) => view({ id: s.id, title: s.title, note: s.note, priceKzt: book.amounts[s.id]! }));
  const digital = plans.filter((p) => p.product === "digital").map((p) => view(p));
  const print = plans.filter((p) => p.product === "print").map((p) => view(p));
  return {
    digital,
    print,
    extras,
    soon: soonFrom(book, has).map((e) => view(e, { soon: true, ...(e.per ? { per: e.per } : {}) })),
    gifts: gifts(),
    secondBookPct: findSku("book.digital.standard") ? SECOND_BOOK_PCT : null,
    communityPct: COMMUNITY_PCT,
    printTopUp: printTopUp(digital, print),
  };
}

/** Самая низкая цена цифровой книги — для витрины на главной; нет тарифов — null. */
export function fromPrice(offers: SiteOffers): number | null {
  const prices = offers.digital.map((o) => o.priceKzt).filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : null;
}
