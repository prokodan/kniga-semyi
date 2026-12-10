"use client";
// Т7а (#1037, флаг accounts_v1): «Новая ссылка для родных» в кабинете книги — владелец со свежим кодом. Новая ссылка приходит
// в ответе server action (в URL, журнал и письмо не попадает); позже её можно открыть из «Мои книги» → «Открыть книгу».
import { useActionState, useState } from "react";

export type OwnerLinkState = { ok: boolean; message: string; link?: string } | null;
type OwnerLinkAction = (prev: OwnerLinkState, fd: FormData) => Promise<OwnerLinkState>;

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 font-mono text-sm text-ink";
const secondary = "min-h-12 w-full rounded-button border border-line bg-paper px-6 py-3 text-center text-ink";
const danger = "min-h-12 w-full rounded-button border border-danger px-6 py-3 text-center font-semibold text-danger disabled:opacity-60";

export function OwnerLinkForm({ familyId, action }: { familyId: string; action: OwnerLinkAction }) {
  const [state, run, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);
  if (state?.ok && state.link) {
    const link = state.link;
    return (
      <div className="flex flex-col gap-3 rounded-card bg-paper-deep p-4" data-testid="owner-link-new">
        <p role="status" className="text-ink">
          {state.message}
        </p>
        <p className="text-ink-soft">Скопируйте новую ссылку и отправьте родным. Позже её можно открыть в «Мои книги» → «Открыть книгу». Мы прислали вам письмо, что ссылка сменилась.</p>
        <input readOnly value={link} aria-label="Новая ссылка на книгу" className={field} data-testid="owner-link-value" onFocus={(e) => e.currentTarget.select()} />
        <button
          type="button"
          className={secondary}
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
      <label className="flex min-h-12 items-start gap-3 text-ink">
        <input type="checkbox" name="confirm" value="yes" required className="mt-1 size-6 shrink-0" data-testid="owner-link-confirm" />
        Я понимаю: прежняя ссылка и QR-коды с ней перестанут открывать книгу
      </label>
      {state && !state.ok ? (
        <p role="alert" className="text-danger" data-testid="owner-link-err">
          {state.message}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={danger} data-testid="owner-link-reissue">
        {pending ? "Выпускаем…" : "Выпустить новую ссылку"}
      </button>
    </form>
  );
}
