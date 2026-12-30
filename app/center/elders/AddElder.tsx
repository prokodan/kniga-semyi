"use client";
// Ц5: форма «Добавить старейшину». Ошибка в одном поле не стирает остальные (#1957), имя и телефон в адрес страницы не попадают.
import { CV3 } from "@/components/center/v3";
import { ActionForm, RepeatKey, SubmitButton, useAnswer } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { addElderAction } from "./actions";

const SOFT = "text-body-v3 text-ink-soft";
const LABEL = "flex flex-col gap-2 text-body-v3 text-walnut";

export function AddElder({ today, last, volunteers, repeat }: { today: string; last: string; volunteers: { id: string; name: string }[]; repeat: string }) {
  const { t } = useT();
  const [note, form] = useAnswer(addElderAction, null);
  return (
    <ActionForm {...form} keep className="flex flex-col gap-4 sm:max-w-md" data-testid="elder-form">
      <RepeatKey name="key" value={repeat} />
      <label className={LABEL}>
        {t("cb.elders.name")}
        <input name="name" required maxLength={120} autoComplete="off" className={CV3.input} />
      </label>
      <label className={LABEL}>
        {t("cb.elders.phone")}
        <input name="phone" type="tel" maxLength={32} autoComplete="off" className={CV3.input} />
        <span className={SOFT}>{t("cb.elders.phone.hint")}</span>
      </label>
      <label className={LABEL}>
        {t("cb.elders.day")}
        <input name="day" type="date" min={today} max={last} defaultValue={today} className={CV3.input} />
      </label>
      <label className={LABEL}>
        {t("cb.elders.volunteer")}
        <select name="volunteer" defaultValue="" className={CV3.input}>
          <option value="">{t("cb.elders.volunteer.any")}</option>
          {volunteers.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex min-h-12 cursor-pointer items-start gap-3 text-body-v3 text-walnut">
        <input type="checkbox" name="agreed" required className="mt-1 size-6 shrink-0 accent-copper" />
        {t("cb.elders.agree")}
      </label>
      {note ? (
        <p role="alert" className={CV3.error} data-testid="elder-note" data-note={note}>
          {t(`cb.elders.r.${note}`)}
        </p>
      ) : null}
      <SubmitButton busy="add" className={`${CV3.btn} self-start`}>
        {t("cb.elders.add")}
      </SubmitButton>
      <p className={SOFT}>{t("cb.elders.keep")}</p>
    </ActionForm>
  );
}
