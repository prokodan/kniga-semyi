// П3 (#2163): условия тарифа словами — одна строка «название — значение» на условие. Рядом с прежними видно, что изменилось.
import type { TariffTerms } from "../price/settings";
import { count, sum } from "./words";

const pct = (bp: number) => `${String(bp / 100).replace(".", ",")} %`;

export function termLines(t: TariffTerms): [string, string][] {
  const b = t.body;
  const m = (n: number) => sum(n, t.currency);
  const shape: [string, string][] =
    b.shape === "pages"
      ? [
          ["Книга с переплётом", m(b.base)],
          ["Страниц уже в цене", String(b.includedPages)],
          ["Ч/б страница сверх", m(b.extraBw)],
          ["Цветная страница сверх", m(b.extraColor)],
          ["Страница с фото", m(b.photoPage)],
        ]
      : b.steps.map((s) => [`До ${s.upTo} страниц`, m(s.price)]);
  return [
    ...shape,
    ["Упаковка", m(b.packaging)],
    ["Доставка", b.delivery.map((d) => m(d.price)).join(", ")],
    ["Скидки за тираж", b.runDiscounts.length ? b.runDiscounts.map((d) => `от ${d.from} — ${pct(d.bp)}`).join(", ") : "нет"],
    ["НДС", `${t.vatIncluded ? "в цене" : "сверху"}, ${pct(t.vatBp)}`],
    ["Страниц в книге", `от ${t.minPages} до ${t.maxPages}`],
    ["Срок", count(t.leadDays, "рабочий день", "рабочих дня", "рабочих дней")],
  ];
}

/** Строки «было — стало»: одинаковые имена сводим в одну, изменённые помечаем. */
export function termsDiff(was: TariffTerms | null, next: TariffTerms): { name: string; was: string | null; next: string | null; changed: boolean }[] {
  const a = new Map(was ? termLines(was) : []);
  const b = new Map(termLines(next));
  return [...new Set([...b.keys(), ...a.keys()])].map((name) => {
    const x = a.get(name) ?? null;
    const y = b.get(name) ?? null;
    return { name, was: x, next: y, changed: was !== null && x !== y };
  });
}
