// Р6б (флаг rod_discount, docs/v3/ROD.md §11): что о скидке и зачёте Рода видит покупатель. Чистый модуль без сервера — его читают экраны
// оплаты и тесты. Причина отказа (RodNo) сюда не попадает: sponsor и limit говорят о чужой семье, поэтому «скидки нет» — это просто
// обычная цена без слов.
import type { PriceBook } from "../catalog";
import { quote } from "../pricing";
import type { RodOffer } from "./service";

export type RodCreditNote =
  /** Зачёт есть, но платить им ещё рано: date — не позже этого дня */
  | { kind: "pending"; kzt: number; date: string | null }
  /** Им можно платить: date — по какой день */
  | { kind: "active"; kzt: number; date: string | null }
  /** Семья попросила вернуть деньги за книгу — ждём решения */
  | { kind: "frozen"; kzt: number; date: null }
  /** Зачётом сейчас платят в другом месте */
  | { kind: "busy"; kzt: number; date: null };

export interface RodView {
  /** Готовые входы quote(): экран считает ту же цену, что заказ */
  rod: { pct: number } | null;
  credit: { kzt: number } | null;
  /** Скидка ждёт «Да, это наши»: на сколько % подешевеет книга */
  waiting: number | null;
  note: RodCreditNote | null;
  /** Зачётом уже начали платить за этот товар книги (open_key): остальным он пока не достанется — rodFor */
  heldBy: string | null;
}

export function rodView(o: RodOffer): RodView {
  return { rod: o.rod, credit: o.credit, waiting: o.discount.state === "waiting" ? o.discount.pct : null, note: noteOf(o), heldBy: o.credit ? (o.creditState?.heldBy ?? null) : null };
}

/** Вид для одного товара: зачёт держит начатая оплата другого — цена полная, как посчитает и заказ. */
export function rodFor(v: RodView | null, openKey: string): RodView | null {
  if (!v?.credit || !v.heldBy || v.heldBy === openKey) return v;
  return { ...v, credit: null, note: { kind: "busy", kzt: v.credit.kzt, date: null } };
}

/** Потрачен, истёк или сгорел — молчим: платить нечем, а напоминать об этом при каждой покупке незачем. */
function noteOf({ creditState: c }: RodOffer): RodCreditNote | null {
  if (!c || (c.state !== "pending" && c.state !== "active")) return null;
  if (c.frozen) return { kind: "frozen", kzt: c.kzt, date: null };
  if (c.busy) return { kind: "busy", kzt: c.kzt, date: null };
  return c.state === "active" ? { kind: "active", kzt: c.kzt, date: c.until } : { kind: "pending", kzt: c.kzt, date: c.from };
}

/** Входы quote() из вида. Рода нет — пусто: расчёт и запросы те же, что без флага. */
export const rodInputs = (v: Pick<RodView, "rod" | "credit"> | null | undefined): { rod?: { pct: number } | null; rodCredit?: { kzt: number } | null } => (v ? { rod: v.rod, rodCredit: v.credit } : {});

export interface ExtraPrice {
  /** К оплате */
  kzt: number;
  /** Сколько из цены взял зачёт Рода */
  creditKzt: number;
}

/** Цена допа (язык, аудиокнига, сказка) с зачётом — тем же quote(), что заказ. Товара нет в прайсе — цена, что дал экран. */
export function extraPrice(book: PriceBook, sku: string, fallbackKzt: number, v: RodView | null): ExtraPrice {
  if (!v?.credit || !(sku in book.amounts)) return { kzt: fallbackKzt, creditKzt: 0 };
  const line = quote({ items: [{ sku }], book, paidBooks: 0, ...rodInputs(v) }).lines[0]!;
  return { kzt: line.totalKzt, creditKzt: line.rodCreditKzt ?? 0 };
}

/** Сумма с экрана для заказа: сервер возьмёт ровно её или не создаст заказ. Ни Рода, ни price_recheck (П2) — поля в запросе нет. */
export const expects = (v: unknown, kzt: number): { expectKzt?: number } => (v ? { expectKzt: kzt } : {});

/** Хвост ключа повтора для покупок «раз в минуту»: цена на экране изменилась — это новый заказ, а не повтор закрытого. */
export const sumKey = (expectKzt: number | undefined): string => (expectKzt === undefined ? "" : `:${expectKzt}`);
