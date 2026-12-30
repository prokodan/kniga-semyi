// П3 (#2163): условия тарифа списком; was задан — «было / стало», изменённые строки выделены.
import { termsDiff } from "@/lib/print/admin/tariff-words";
import type { TariffTerms } from "@/lib/print/price/settings";

export function Terms({ was = null, next, testId }: { was?: TariffTerms | null; next: TariffTerms; testId?: string }) {
  return (
    <dl data-testid={testId}>
      {termsDiff(was, next).map((l) => (
        <div key={l.name} className="flex items-baseline justify-between gap-3 border-b border-line py-2 last:border-b-0" data-changed={l.changed || undefined}>
          <dt className="text-ink-soft">{l.name}</dt>
          <dd className={`text-right tabular-nums ${l.changed ? "font-semibold text-ink" : "text-ink-soft"}`}>
            {l.changed ? (
              <>
                <span className="font-normal text-muted">
                  <span className="sr-only">было </span>
                  <s>{l.was ?? "нет"}</s>
                </span>{" "}
                <span className="sr-only">стало </span>
                {l.next ?? "убрали"}
              </>
            ) : (
              l.next
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
