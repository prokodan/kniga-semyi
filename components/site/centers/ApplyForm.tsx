"use client";
// Ц3 (docs/v3/CENTERS.md §12.5): «Расскажите о центре». Ошибка — одной строкой над кнопкой, написанное остаётся: форма уходит через
// startTransition, поэтому React её не очищает. Без JS форма тоже отправится. Проверяет поля сервер (lib/centers/apply.ts).
import { startTransition, useActionState } from "react";
import { applyAction } from "@/app/(centers)/centers/start/actions";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { ORG_KINDS } from "@/lib/types";

export function ApplyForm({ country }: { country: string }) {
  const { t } = useT();
  const [state, send, busy] = useActionState(applyAction, { error: null });
  const e = state.error;
  return (
    <form
      action={send}
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => send(fd));
      }}
      className={ENTRY_V3.block}
      data-testid="center-apply"
    >
      <input type="hidden" name="country" value={country} />
      <label className={ENTRY_V3.label}>
        {t("cs.start.name")}
        <input name="name" required maxLength={120} autoComplete="organization" aria-invalid={e === "name"} className={ENTRY_V3.field} />
        <span className={ENTRY_V3.hint}>{t("cs.start.name.hint")}</span>
      </label>
      <label className={ENTRY_V3.label}>
        {t("cs.start.kind")}
        <select name="kind" defaultValue={ORG_KINDS[0]} className={ENTRY_V3.field}>
          {ORG_KINDS.map((k) => (
            <option key={k} value={k}>
              {t(`cs.kind.${k}`)}
            </option>
          ))}
        </select>
      </label>
      <label className={ENTRY_V3.label}>
        {t("cs.start.city")}
        <input name="city" required maxLength={80} autoComplete="address-level2" aria-invalid={e === "text"} className={ENTRY_V3.field} />
      </label>
      <label className={ENTRY_V3.label}>
        {t("cs.start.contact")}
        <input name="contact" required maxLength={80} autoComplete="name" aria-invalid={e === "contact"} className={ENTRY_V3.field} />
      </label>
      <label className={ENTRY_V3.label}>
        {t("cs.start.phone")}
        <input name="phone" type="tel" required maxLength={24} autoComplete="tel" aria-invalid={e === "phone"} className={ENTRY_V3.field} />
        <span className={ENTRY_V3.hint}>{t("cs.start.phone.hint")}</span>
      </label>
      {e && !busy && (
        <p role="alert" className={ENTRY_V3.error} data-testid="center-apply-error" data-error={e}>
          {t(e === "closed" ? "cs.start.closed" : `cs.start.e.${e}`)}
        </p>
      )}
      <SubmitButton busy="send" className={ENTRY_V3.primary}>
        {t("cs.start.send")}
      </SubmitButton>
      <p className={ENTRY_V3.hint}>{t("cs.start.send.hint")}</p>
    </form>
  );
}
