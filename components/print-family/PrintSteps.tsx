// П4 (docs/v3/PRINT.md §6): где сейчас печатная книга — четыре слова для семьи и трек-номер. Без хуков: годится и странице книги, и кабинету.
import type { T } from "@/lib/i18n/translate";
import type { FamilyPrintState } from "@/lib/print/types";
import { PRINT_STEPS } from "./types";

export function PrintSteps({ state, tracking = null, carrier = null, t }: { state: FamilyPrintState; tracking?: string | null; carrier?: string | null; t: T }) {
  const at = PRINT_STEPS.indexOf(state);
  return (
    <div className="flex flex-col gap-3" data-testid="print-steps" data-state={state}>
      <ol className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {PRINT_STEPS.map((s, i) => (
          <li key={s} aria-current={i === at ? "step" : undefined} className={`flex flex-col gap-1 border-t-4 pt-2 ${i <= at ? "border-jade" : "border-line"}`}>
            <span className={i === at ? "font-semibold text-ink" : i < at ? "text-ink-soft" : "text-muted"}>{t(`pf.state.${s}`)}</span>
          </li>
        ))}
      </ol>
      {tracking ? (
        <p className="wrap-anywhere text-ink" data-testid="print-tracking">
          {t("pf.tracking")} <strong className="font-semibold select-all">{tracking}</strong>
          {carrier ? ` · ${carrier}` : ""}
        </p>
      ) : null}
    </div>
  );
}
