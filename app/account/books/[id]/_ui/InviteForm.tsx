"use client";
// Т9 (#1080, флаг accounts_v1): «Пригласить» в кабинете книги — владелец или соавтор со свежим кодом. Т10 (#1099): роль — соавтор
// (записывает и правит вместе с вами) или читатель (видит и слушает книгу, без записи и правок). Письмо — код
// приглашения и адрес входа, без ссылки с токеном семьи. Код на экране — только тестовый адаптер писем (dev), не в Production.
import { useActionState } from "react";

export type InviteState = { ok: boolean; message: string; shown?: string } | null;
type InviteAction = (prev: InviteState, fd: FormData) => Promise<InviteState>;

const field = "min-h-12 w-full rounded-button border border-line bg-paper px-4 py-3 text-ink";
const primary = "min-h-12 w-full rounded-button bg-seal px-6 py-4 text-center font-semibold text-paper active:bg-seal-dark disabled:opacity-60";

export function InviteForm({ familyId, action }: { familyId: string; action: InviteAction }) {
  const [state, run, pending] = useActionState(action, null);
  return (
    <form action={run} className="flex flex-col gap-3" data-testid="invite-form">
      <input type="hidden" name="family" value={familyId} />
      <label className="flex flex-col gap-2 text-ink">
        Почта приглашённого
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
          className={field}
          data-testid="invite-email"
        />
      </label>
      <fieldset className="flex flex-col gap-2" data-testid="invite-role">
        <legend className="mb-1 text-ink">Кем пригласить</legend>
        <label className="flex min-h-12 items-start gap-3 rounded-card border border-line p-3 text-ink">
          <input type="radio" name="role" value="editor" defaultChecked className="mt-1 size-5" data-testid="invite-role-editor" />
          <span className="flex flex-col">
            <b className="font-semibold">Соавтор</b>
            <span className="text-sm text-ink-soft">Записывает и правит книгу вместе с вами, приглашает родных, скачивает архив.</span>
          </span>
        </label>
        <label className="flex min-h-12 items-start gap-3 rounded-card border border-line p-3 text-ink">
          <input type="radio" name="role" value="viewer" className="mt-1 size-5" data-testid="invite-role-viewer" />
          <span className="flex flex-col">
            <b className="font-semibold">Читатель</b>
            <span className="text-sm text-ink-soft">Читает главы и слушает рассказы. Записывать и править не может.</span>
          </span>
        </label>
      </fieldset>
      {state ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "rounded-card bg-paper-deep p-3 text-ink" : "text-danger"} data-testid={state.ok ? "invite-ok" : "invite-err"}>
          {state.message}
        </p>
      ) : null}
      {state?.ok && state.shown ? (
        <p className="rounded-card border border-line p-3 text-sm text-ink-soft" data-testid="dev-invite-code">
          Тестовый сайт: код приглашения <strong>{state.shown}</strong>
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={primary} data-testid="invite-send">
        {pending ? "Отправляем…" : "Отправить приглашение"}
      </button>
    </form>
  );
}
