// Ц5 (§4.4): кому рассказчик или семья разрешили показывать книгу. Сотрудник только выключает: включить может тот, чья это история.
import { stopShowAction } from "@/app/center/books/actions";
import { StatusChip } from "@/components/center/StatusChip";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { BookItem } from "@/lib/centers/list";
import { STATUS } from "@/lib/centers/status";
import type { T } from "@/lib/i18n/translate";

const WHAT = ["staff", "screen"] as const;

export function ShowBlock({ book: b, t }: { book: BookItem; t: T }) {
  const on = { staff: b.staffOn, screen: b.screenOn };
  return (
    <section className={CV3.card} aria-labelledby="book-show" data-testid="book-show" data-show={b.show}>
      <h2 id="book-show" className={CV3.h2}>
        {t("cb.show.title")}
      </h2>
      <StatusChip status={STATUS.show[b.show]} t={t} />
      {!b.staffOn ? (
        <p className="text-body-v3 text-walnut" data-testid="book-closed">
          {t(b.status === "family" ? "cb.show.no.family" : "cb.show.no")}
        </p>
      ) : !b.staffReads ? (
        <p className="text-body-v3 text-walnut">{t("cb.show.team")}</p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {WHAT.map((w) => (
          <li key={w} className="flex flex-col gap-1 border-t border-line pt-3">
            <p className="flex flex-wrap justify-between gap-x-4 text-body-v3 text-walnut">
              <span className="font-semibold">{t(`cb.show.${w}`)}</span>
              <span className={on[w] ? "text-jade" : "text-ink-soft"}>{t(on[w] ? "cb.show.on" : "cb.show.off")}</span>
            </p>
            {on[w] ? (
              <details>
                <summary className="flex min-h-12 cursor-pointer items-center text-body-v3 text-danger underline underline-offset-4">{t("cb.show.stop")}</summary>
                <ActionForm action={stopShowAction} className="flex max-w-xl flex-col gap-3 pt-2" data-testid={`show-stop-${w}`}>
                  <input type="hidden" name="book" value={b.familyId} />
                  <input type="hidden" name="what" value={w} />
                  <p className="text-body-v3 text-walnut">{t(`cb.show.stop.${w}`)}</p>
                  <SubmitButton busy="wait" className="min-h-12 self-start rounded-button border border-danger px-5 font-semibold text-danger">
                    {t("cb.show.stop.yes")}
                  </SubmitButton>
                </ActionForm>
              </details>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
