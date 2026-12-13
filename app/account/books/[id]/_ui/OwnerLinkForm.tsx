"use client";
// Т7а (#1037, флаг accounts_v1): «Новая ссылка для родных» в кабинете книги — владелец со свежим кодом. Новая ссылка приходит
// в ответе server action (в URL, журнал и письмо не попадает); позже её можно открыть из «Мои книги» → «Открыть книгу».
import { useActionState, useState } from "react";
import { useEntryV3 } from "@/app/_ui/EntryV3";
import { ENTRY_V3 } from "@/app/_ui/entry-v3";

export type OwnerLinkState = { ok: boolean; message: string; link?: string } | null;
type OwnerLinkAction = (prev: OwnerLinkState, fd: FormData) => Promise<OwnerLinkState>;

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 font-mono text-sm text-ink";
const secondary = "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-center text-ink";
const danger = "min-h-12 w-full rounded-button border border-danger px-6 py-3 text-center font-semibold text-danger disabled:opacity-60";

// Д2d (флаг design_v3): классы — прежние или v3; «Выпустить новую ссылку» — опасное действие (обводка danger)
const LEGACY = {
  field,
  secondary,
  danger,
  box: "flex flex-col gap-3 rounded-card bg-paper-deep p-4",
  text: "text-ink",
  soft: "text-ink-soft",
  check: "flex min-h-12 items-start gap-3 text-ink",
  checkbox: "mt-1 size-6 shrink-0",
  err: "text-danger",
};
const V3: typeof LEGACY = {
  field: "min-h-12 w-full rounded-2xl border border-line bg-paper px-4 py-3 font-mono text-body-v3 text-walnut",
  secondary: ENTRY_V3.secondary,
  danger: ENTRY_V3.danger,
  box: `flex flex-col gap-3 ${ENTRY_V3.inset}`,
  text: ENTRY_V3.text,
  soft: ENTRY_V3.soft,
  check: "flex min-h-12 items-start gap-3 text-walnut",
  checkbox: "mt-1 size-6 shrink-0 accent-danger",
  err: "text-danger",
};

export function OwnerLinkForm({ familyId, action }: { familyId: string; action: OwnerLinkAction }) {
  const [state, run, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);
  const c = useEntryV3() ? V3 : LEGACY;
  if (state?.ok && state.link) {
    const link = state.link;
    return (
      <div className={c.box} data-testid="owner-link-new">
        <p role="status" className={c.text}>
          {state.message}
        </p>
        <p className={c.soft}>Скопируйте новую ссылку и отправьте родным. Позже её можно открыть в «Мои книги» → «Открыть книгу». Мы прислали вам письмо, что ссылка сменилась.</p>
        <input readOnly value={link} aria-label="Новая ссылка на книгу" className={c.field} data-testid="owner-link-value" onFocus={(e) => e.currentTarget.select()} />
        <button
          type="button"
          className={c.secondary}
          onClick={() => {
            void navigator.clipboard?.writeText(link).then(() => setCopied(true));
          }}
        >
          {copied ? "Скопировано" : "Скопировать ссылку"}
        </button>
      </div>
    );
  }
  return (
    <form action={run} className="flex flex-col gap-3">
      <input type="hidden" name="family" value={familyId} />
      <label className={c.check}>
        <input type="checkbox" name="confirm" value="yes" required className={c.checkbox} data-testid="owner-link-confirm" />
        Я понимаю: прежняя ссылка и QR-коды с ней перестанут открывать книгу
      </label>
      {state && !state.ok ? (
        <p role="alert" className={c.err} data-testid="owner-link-err">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={c.danger} data-testid="owner-link-reissue">
        {pending ? "Выпускаем…" : "Выпустить новую ссылку"}
      </button>
    </form>
  );
}
