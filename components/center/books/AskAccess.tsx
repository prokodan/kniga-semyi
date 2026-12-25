// Ц5 (§4.5): «Попросить доступ» — книга у семьи, показа нет. Уже просили — вместо кнопки две даты: когда просили и с какого дня снова.
import { askAction } from "@/app/center/books/actions";
import { CV3 } from "@/components/center/v3";
import { ActionForm, SubmitButton } from "@/components/ui/form";
import type { BookItem } from "@/lib/centers/list";
import type { T } from "@/lib/i18n/translate";

export function AskAccess({ book: b, day, t }: { book: BookItem; day: (at: string) => string; t: T }) {
  if (!b.ask) return null;
  return (
    <section className={CV3.card} aria-labelledby="book-ask" data-testid="book-ask" data-open={b.ask.open}>
      <h2 id="book-ask" className={CV3.h2}>
        {t("cb.ask.title")}
      </h2>
      {b.ask.open ? (
        <ActionForm action={askAction} className="flex flex-col gap-3">
          <input type="hidden" name="book" value={b.familyId} />
          <fieldset className="flex flex-col gap-1">
            <legend className="text-body-v3 text-ink-soft">{t("cb.ask.what")}</legend>
            {(["staff", "screen"] as const).map((w) => (
              <label key={w} className="flex min-h-12 cursor-pointer items-center gap-3 text-body-v3 text-walnut">
                <input type="checkbox" name={w} defaultChecked={w === "staff"} className="size-6 shrink-0 accent-copper" />
                {t(`cb.family.ask.${w}`)}
              </label>
            ))}
          </fieldset>
          <SubmitButton busy="send" className={`${CV3.btn} self-start`}>
            {t("cb.ask.send")}
          </SubmitButton>
          <p className="text-body-v3 text-ink-soft">{t(b.hasOwner ? "cb.ask.text" : "cb.ask.text.link")}</p>
        </ActionForm>
      ) : (
        <p className="text-body-v3 text-walnut" data-testid="book-ask-wait">
          {t("cb.ask.wait", { asked: day(b.ask.askedAt), again: day(b.ask.retryAt) })}
        </p>
      )}
    </section>
  );
}
