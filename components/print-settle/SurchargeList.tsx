// П7: просьбы типографии о доплате — её словами и в её валюте. Пересчёта в тенге и наших денег здесь нет.
import Link from "next/link";
import type { Surcharge } from "@/lib/print/settle";
import { dayName, sumIn } from "@/lib/print/settle/show";
import type { Say } from "./words";

export function SurchargeList({ items, w, locale, withOrder = false }: { items: readonly Surcharge[]; w: Say; locale: string; withOrder?: boolean }) {
  return (
    <ul className="flex flex-col" data-testid="surcharge-list">
      {items.map((s) => (
        <li key={s.id} className="flex flex-col gap-1 border-b border-line py-3 last:border-b-0" data-status={s.status}>
          {withOrder && s.number !== undefined ? (
            <Link href={`/print/orders/${s.printOrderId}`} className="flex min-h-12 items-center self-start text-walnut underline underline-offset-4">
              {w("order", { n: s.number })}
            </Link>
          ) : null}
          <span className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-semibold text-walnut tabular-nums">{sumIn(s.amount, s.currency, locale)}</span>
            <span className={s.status === "accepted" ? "font-semibold text-success" : s.status === "declined" ? "text-danger" : "text-ink-soft"}>{w(`s_${s.status}`)}</span>
          </span>
          <span className="break-words whitespace-pre-line text-walnut">{s.reason}</span>
          <span className="text-sm text-ink-soft">{dayName(s.decidedAt ?? s.createdAt, locale)}</span>
        </li>
      ))}
    </ul>
  );
}
