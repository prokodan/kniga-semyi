// П3 (#2163): цена семьи на 80, 120 и 200 страниц с разбором. was задан — «сейчас / станет». Общий для настройки цены и тарифа.
import { Fragment } from "react";
import { priceNotes, type PriceBreakdown, type PriceColumn } from "@/lib/print/admin/preview";
import { DEEPEST_BP } from "@/lib/print/admin/math";
import type { PriceScope } from "@/lib/print/types";
import { formatKzt } from "@/lib/payments/plans";

const PARTS: readonly [keyof PriceBreakdown, string][] = [
  ["printKzt", "Печать"],
  ["packagingKzt", "Упаковка"],
  ["deliveryKzt", "Доставка"],
  ["digitalKzt", "ИИ и хранение"],
  ["bankKzt", "Банк"],
  ["taxKzt", "Налог"],
];
const cell = "py-2 pl-2 text-right align-baseline tabular-nums";
/** Знак ₸ — один раз, в подписи таблицы: с ним в каждой клетке три столбца не помещались в карточку на телефоне. */
const bare = (s: string) => s.replace(/\u00a0₸$/, "");
const kzt = (n: number | null | undefined) => (n === null || n === undefined ? "—" : bare(formatKzt(n)));

export function PriceTable({ next, was, scope, partner, estimate, testId = "price-table" }: { next: readonly PriceColumn[]; was?: readonly PriceColumn[] | null; scope: PriceScope; partner?: readonly (string | null)[]; /** Не действующая цена, а «что вышло бы» */ estimate?: boolean; testId?: string }) {
  const notes = priceNotes(next, estimate);
  // ни цены, ни разбора, сравнивать не с чем — одни прочерки: хватит причины
  const blank = !was && next.every((c) => c.firstKzt === null && !c.parts);
  // валюта партнёра — в названии строки: «Партнёру, USD»
  const unit = partner?.find((v) => v && !v.endsWith("₸"))?.split("\u00a0").at(-1);
  const row = (name: string, values: readonly string[], strong = false) => (
    <tr className="border-t border-line">
      <th scope="row" className={`py-2 text-left font-normal ${strong ? "font-medium text-ink" : "text-ink-soft"}`}>
        {name}
      </th>
      {values.map((v, i) => (
        <td key={next[i]?.pages ?? i} className={`${cell} ${strong ? "font-semibold text-ink" : "text-ink-soft"}`}>
          {v}
        </td>
      ))}
    </tr>
  );
  return (
    <div className="flex flex-col gap-3" data-testid={testId}>
      {blank ? null : (
        <table className="w-full text-sm sm:text-base">
          <caption className="pb-1 text-left text-sm text-muted">Суммы в тенге</caption>
          <thead>
            <tr className="text-muted">
              <th scope="col" className="py-2 text-left font-normal">
                Страниц
              </th>
              {next.map((c) => (
                <th key={c.pages} scope="col" className="py-2 pl-2 text-right font-normal">
                  {c.pages}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {was ? row("Семья платит сейчас", was.map((c) => kzt(c.firstKzt))) : null}
            {row(was ? "Станет" : "Семья платит", next.map((c) => kzt(c.firstKzt)), true)}
            {row("Следующая книга", next.map((c) => kzt(c.copyKzt)))}
            {partner ? row(unit ? `Партнёру, ${unit}` : "Партнёру", partner.map((v) => (v ? (unit ? v.replace(`\u00a0${unit}`, "") : bare(v)) : "—"))) : null}
            {next.some((c) => c.parts) ? (
              <>
                {PARTS.map(([k, name]) => (
                  <Fragment key={k}>{row(name, next.map((c) => kzt(c.parts?.[k])))}</Fragment>
                ))}
                {was ? row("Прибыль сейчас", was.map((c) => kzt(c.parts?.profitKzt))) : null}
                {row("Наша прибыль", next.map((c) => kzt(c.parts?.profitKzt)), true)}
                {row(`Прибыль со скидкой −${DEEPEST_BP[scope] / 100}\u00a0%`, next.map((c) => kzt(c.parts?.lowProfitKzt)))}
              </>
            ) : null}
          </tbody>
        </table>
      )}
      {notes.length ? (
        <ul className="flex flex-col gap-1 text-base text-danger" data-testid="price-notes">
          {notes.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
