"use client";
// Ц7 (docs/v3/CENTERS.md §8.3): «Купить книги» — количество и сумма до нажатия. Цены приходят со страницы (org_prices), здесь их нет.
// Считает тем же orderLines, что и сервер: сумма на экране и в счёте одна. Без JavaScript поля остаются обычными числами.
import { useState } from "react";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { MAX_QTY, orderLines, tierFor, totalOf, type ItemKey, type Order, type PriceItem } from "@/lib/centers/prices";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";

const STEP = "flex size-14 shrink-0 items-center justify-center rounded-button border border-line bg-paper text-2xl text-walnut hover:bg-linen disabled:opacity-40";
const HINT: Partial<Record<ItemKey, "cm.item.print.hint" | "cm.item.set.hint">> = { print: "cm.item.print.hint", set: "cm.item.set.hint" };

export function BuyForm({ items, formKey, action }: { items: PriceItem[]; formKey: string; action: (fd: FormData) => Promise<void> }) {
  const { t } = useT();
  const [order, setOrder] = useState<Order>({});
  const set = (key: ItemKey, n: number) => setOrder((o) => ({ ...o, [key]: Math.max(0, Math.min(MAX_QTY, Math.trunc(n) || 0)) }));
  // #2092: количество, набранное до загрузки скриптов, — в сумму
  const early = useEarlyFields((name, value) => {
    const item = items.find((x) => `q_${x.key}` === name);
    if (item) set(item.key, Number(value));
  });
  const lines = orderLines(items, order, (k) => k);
  const total = lines ? totalOf(lines) : 0;
  return (
    <ActionForm ref={early} action={action} className="flex flex-col gap-5" data-testid="buy-form">
      <input type="hidden" name="key" value={formKey} />
      <input type="hidden" name="seen" value={total} />
      <ul className="flex flex-col gap-3">
        {items.map((item) => {
          const name = t(`cm.item.${item.key}`);
          const qty = order[item.key] ?? 0;
          const tier = tierFor(item, Math.max(1, qty));
          const next = item.tiers.find((x) => x.minQty > Math.max(1, qty));
          return (
            <li key={item.key} className={`${CV3.card} sm:flex-row sm:items-center sm:justify-between`} data-item={item.key}>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold text-walnut">{name}</p>
                <p className="text-body-v3 text-walnut" data-testid="buy-each">
                  {t("cm.buy.each", { price: formatKzt(tier.amountKzt) })}
                </p>
                {next && <p className="text-body-v3 text-ink-soft">{t("cm.buy.from", { n: next.minQty, price: formatKzt(next.amountKzt) })}</p>}
                {HINT[item.key] && <p className="text-body-v3 text-ink-soft">{t(HINT[item.key]!)}</p>}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className={STEP} disabled={qty === 0} onClick={() => set(item.key, qty - 1)} aria-label={t("cm.buy.less", { item: name })}>
                  −
                </button>
                <input
                  name={`q_${item.key}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_QTY}
                  value={qty}
                  onChange={(e) => set(item.key, Number(e.target.value))}
                  onFocus={(e) => e.target.select()}
                  aria-label={t("cm.buy.qty", { item: name })}
                  className="min-h-14 w-20 rounded-card-v3 border border-line bg-paper text-center text-xl text-walnut focus:border-copper focus:outline-none"
                />
                <button type="button" className={STEP} disabled={qty >= MAX_QTY} onClick={() => set(item.key, qty + 1)} aria-label={t("cm.buy.more", { item: name })}>
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <section className={`${CV3.tile} gap-3`} aria-live="polite">
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-walnut">
          <span className="text-lg">{t("cm.buy.total")}</span>
          <span className="font-display text-4xl font-bold" data-testid="buy-total">
            {formatKzt(total)}
          </span>
        </p>
        <SubmitButton busy="create" disabled={!lines} className={`${CV3.btn} w-full sm:w-auto sm:self-start`} data-testid="buy-go">
          {t("cm.buy.go")}
        </SubmitButton>
        <p className="text-body-v3 text-ink-soft">{t(lines ? "cm.buy.go.hint" : "cm.buy.zero")}</p>
      </section>
    </ActionForm>
  );
}
