// #1960: позиции чека — по полной цене, ниже одна строка «скидка и зачёт», внизу итог: чек сходится сам с собой. Один расчёт для
// кабинета, «Покупок» и письма. У старых строк без цены прайса — сколько уплачено (скидка в этой сумме уже есть, второй раз не вычитаем).
export interface ReceiptLine {
  title: string;
  sku: string;
  priceKzt: number | null;
}

type Row = { sku?: string; title?: string | null; unitKzt?: number | null; totalKzt?: number | null };

const sum = (xs: readonly (number | null)[]) => (xs.every((x): x is number => x !== null) ? xs.reduce((a, x) => a + x, 0) : null);
const num = (v: unknown): number | null => (typeof v === "number" ? v : null);

export function receiptOf(o: { items: readonly Row[] | null; amount_kzt: number; discount_kzt: number }): { lines: ReceiptLine[]; discountKzt: number } {
  const items = o.items ?? [];
  const full = items.map((l) => num(l.unitKzt));
  const paid = items.map((l) => num(l.totalKzt));
  const fits = sum(full) === o.amount_kzt + o.discount_kzt;
  const prices = fits ? full : paid;
  return {
    lines: items.map((l, i) => ({ title: l.title?.trim() ?? "", sku: l.sku ?? "", priceKzt: prices[i] ?? null })),
    discountKzt: !fits && items.length > 0 && sum(paid) === o.amount_kzt ? 0 : o.discount_kzt,
  };
}
