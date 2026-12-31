// П4 (docs/v3/PRINT.md §11): печать на витрине цен — только «от N ₸» из расчёта печати, а не из прайса. Чистая функция: страница и тесты.
import type { OfferView } from "@/components/site/OfferCard";
import { PLAN_OF_KIND } from "./types";
import type { PrintFrom } from "./PrintEntry";

interface WithPrint {
  print: OfferView[];
  soon: OfferView[];
  printTopUp: { fromTitle: string; priceKzt: number } | null;
}

/**
 * Печать через партнёров включена: цены печати — «от», закрытый вид уходит с витрины. «Ещё экземпляр» больше не «скоро» — его берут
 * в том же заказе. Доплату числом не называем: цена зависит от книги.
 */
export function withLivePrint<O extends WithPrint>(offers: O, from: PrintFrom): O {
  const price = new Map(Object.entries(PLAN_OF_KIND).map(([kind, plan]) => [plan, from[kind as keyof PrintFrom]]));
  return {
    ...offers,
    print: offers.print.flatMap((o) => (price.get(o.id) ? [{ ...o, priceKzt: price.get(o.id)! }] : [])),
    soon: offers.soon.filter((o) => o.id !== "extra.copy" && o.id !== "copy"),
    printTopUp: null,
  };
}
