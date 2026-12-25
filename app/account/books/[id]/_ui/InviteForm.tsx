"use client";
// Т9 (#1080, флаг accounts_v1): «Пригласить» в кабинете книги — владелец или соавтор со свежим кодом. Т10 (#1099): роль — соавтор
// (записывает и правит вместе с вами) или читатель (видит и слушает книгу, без записи и правок). Письмо — код
// приглашения и адрес входа, без ссылки с токеном семьи. Код на экране — только тестовый адаптер писем (dev), не в Production.
import { useActionState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";
import { SubmitButton } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { rich } from "../../../_lib/rich";

export type InviteState = { ok: boolean; message: string; shown?: string } | null;
type InviteAction = (prev: InviteState, fd: FormData) => Promise<InviteState>;

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark disabled:opacity-60";

// Д2d (флаг design_v3): классы — прежние или v3; поля, роли и кнопка те же
const LEGACY = {
  field,
  primary,
  label: "flex flex-col gap-2 text-ink",
  legend: "mb-1 text-ink",
  option: "flex min-h-12 items-start gap-3 rounded-card border border-line p-3 text-ink",
  radio: "mt-1 size-5",
  hint: "text-sm text-ink-soft",
  ok: "rounded-card bg-paper-deep p-3 text-ink",
  err: "text-danger",
  dev: "rounded-card border border-line p-3 text-sm text-ink-soft",
};
const V3: typeof LEGACY = {
  field: ENTRY_V3.field,
  primary: ENTRY_V3.primary,
  label: ENTRY_V3.label,
  legend: "mb-1 text-walnut",
  option: "flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border border-line bg-paper p-4 text-walnut has-[:checked]:border-copper",
  radio: "mt-1 size-5 accent-copper",
  hint: "text-body-v3 text-ink-soft",
  ok: ENTRY_V3.note,
  err: "text-danger",
  dev: "rounded-card-v3 border border-line p-4 text-body-v3 text-ink-soft",
};

export function InviteForm({ familyId, action }: { familyId: string; action: InviteAction }) {
  const [state, run] = useActionState(action, null);
  const c = useEntryV3() ? V3 : LEGACY;
  const { t } = useT();
  return (
    <form action={run} className="flex flex-col gap-3" data-testid="invite-form">
      <input type="hidden" name="family" value={familyId} />
      <label className={c.label}>
        {t("acc.form.invite.email")}
        <input
          type="email"
          name="email"
          required
          inputMode="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          placeholder="name@mail.ru"
          className={c.field}
          data-testid="invite-email"
        />
      </label>
      <fieldset className="flex flex-col gap-2" data-testid="invite-role">
        <legend className={c.legend}>{t("acc.form.invite.as")}</legend>
        <label className={c.option}>
          <input type="radio" name="role" value="editor" defaultChecked className={c.radio} data-testid="invite-role-editor" />
          <span className="flex flex-col">
            <b className="font-semibold">{t("acc.form.invite.editor")}</b>
            <span className={c.hint}>{t("acc.form.invite.editorHint")}</span>
          </span>
        </label>
        <label className={c.option}>
          <input type="radio" name="role" value="viewer" className={c.radio} data-testid="invite-role-viewer" />
          <span className="flex flex-col">
            <b className="font-semibold">{t("acc.form.invite.viewer")}</b>
            <span className={c.hint}>{t("acc.form.invite.viewerHint")}</span>
          </span>
        </label>
      </fieldset>
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? c.ok : c.err} data-testid={state.ok ? "invite-ok" : "invite-err"}>
          {state.message}
        </p>
      ) : null}
      {state?.ok && state.shown ? (
        <p className={c.dev} data-testid="dev-invite-code">
          {rich(t, "acc.form.invite.dev", {}, { code: <strong>{state.shown}</strong> })}
        </p>
      ) : null}
      <SubmitButton busy="send" className={c.primary} data-testid="invite-send">
        {t("acc.form.invite.send")}
      </SubmitButton>
    </form>
  );
}
