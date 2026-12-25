"use client";
// А2 (#1667, решение Данила 20.12, флаг account_nav): «Передать книгу» в кабинете — владелец выбирает соавтора, отмечает галочку и
// подтверждает свежим кодом (нет кода — экран «подтвердите кодом»). Получателю уходит письмо со ссылкой; книга перейдёт, когда он
// подтвердит. Ссылка на экране — только тестовый адаптер писем (dev), не в Production. Почты — только маской.
import { useActionState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";

export type TransferState = { ok: boolean; message: string; shown?: string } | null;
type TransferAction = (prev: TransferState, fd: FormData) => Promise<TransferState>;

const LEGACY = {
  label: "flex flex-col gap-2 text-ink",
  field: "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink",
  check: "flex min-h-12 items-start gap-3 text-ink",
  checkbox: "mt-1 size-6 shrink-0",
  primary: "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark disabled:opacity-60",
  hint: "text-sm text-muted",
  ok: "rounded-card bg-paper-deep p-3 text-ink",
  err: "text-danger",
  dev: "rounded-card border border-line p-3 text-sm text-ink-soft break-all",
};
const V3: typeof LEGACY = {
  label: ENTRY_V3.label,
  field: ENTRY_V3.field,
  check: "flex min-h-12 items-start gap-3 text-walnut",
  checkbox: "mt-1 size-6 shrink-0 accent-copper",
  primary: ENTRY_V3.primary,
  hint: ENTRY_V3.hint,
  ok: ENTRY_V3.note,
  err: "text-danger",
  dev: "rounded-card-v3 border border-line p-4 text-body-v3 text-ink-soft break-all",
};

export function TransferForm({
  familyId,
  candidates,
  fresh,
  action,
}: {
  familyId: string;
  candidates: { accountId: string; masked: string | null }[];
  fresh: boolean;
  action: TransferAction;
}) {
  const [state, run] = useActionState(action, null);
  const c = useEntryV3() ? V3 : LEGACY;
  const { t } = useT();
  const one = candidates.length === 1;
  return (
    <form action={run} className="flex flex-col gap-3" data-testid="transfer-form">
      <input type="hidden" name="family" value={familyId} />
      <label className={c.label}>
        {t("at.tr.choose")}
        <select name="to" required defaultValue={one ? candidates[0]!.accountId : ""} className={c.field} data-testid="transfer-to">
          {one ? null : (
            <option value="" disabled>
              {t("at.tr.pick")}
            </option>
          )}
          {candidates.map((p) => (
            <option key={p.accountId} value={p.accountId}>
              {p.masked ?? t("acc.book.member")}
            </option>
          ))}
        </select>
      </label>
      <label className={c.check}>
        <input type="checkbox" name="confirm" value="yes" required className={c.checkbox} data-testid="transfer-confirm" />
        {t("at.tr.confirm")}
      </label>
      {!fresh ? <p className={c.hint}>{t("acc.book.reauthHint")}</p> : null}
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? c.ok : c.err} data-testid={state.ok ? "transfer-ok" : "transfer-err"}>
          {state.message}
        </p>
      ) : null}
      {state?.ok && state.shown ? (
        <a href={state.shown} className={c.dev} data-testid="dev-transfer-link">
          {state.shown}
        </a>
      ) : null}
      <SubmitButton busy="send" disabled={Boolean(state?.ok)} className={c.primary} data-testid="transfer-submit">
        {t("at.tr.submit")}
      </SubmitButton>
    </form>
  );
}
