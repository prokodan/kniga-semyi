// Ц5 (§4.3): «кому книга» — пометка рассказчика, прав не даёт. Сотрудник поправит, если рассказчик передумал.
import { planAction } from "@/app/center/books/actions";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { BookItem } from "@/lib/centers/list";
import type { T } from "@/lib/i18n/translate";
import { BOOK_PLANS } from "@/lib/types";

export function PlanBlock({ book: b, t }: { book: BookItem; t: T }) {
  return (
    <>
      <p className="text-body-v3 text-walnut" data-testid="book-plan" data-plan={b.plan}>
        {t("cb.book.plan", { plan: t(`cb.plan.${b.plan}`) })}
      </p>
      <details>
        <summary className="flex min-h-12 cursor-pointer items-center text-body-v3 text-ink-soft underline underline-offset-4">{t("cb.book.plan.change")}</summary>
        <ActionForm action={planAction} className="flex flex-col gap-3 pt-2" data-testid="book-plan-form">
          <input type="hidden" name="book" value={b.familyId} />
          <p className="text-body-v3 text-ink-soft">{t("cb.book.plan.text")}</p>
          {BOOK_PLANS.map((p) => (
            <label key={p} className="flex min-h-12 cursor-pointer items-center gap-3 text-body-v3 text-walnut">
              <input type="radio" name="plan" value={p} defaultChecked={p === b.plan} className="size-6 shrink-0 accent-copper" />
              {t(`cb.plan.${p}`)}
            </label>
          ))}
          <SubmitButton busy="save" className={`${CV3.ghost} self-start`}>
            {t("cb.book.plan.save")}
          </SubmitButton>
        </ActionForm>
      </details>
    </>
  );
}
