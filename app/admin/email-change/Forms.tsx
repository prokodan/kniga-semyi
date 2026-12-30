"use client";
// Ф9 (#2042): формы «Сменить почту человеку» — ответ сервера рядом с кнопкой, введённое не стирается.
import type { ReactNode } from "react";
import { btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";
import { ActionForm, SubmitButton, useAnswer } from "@/components/ui/form";
import { approveChangeAction, findAccountAction, resendLetterAction, startChangeAction, stopChangeAction, type EmailChangeAnswer } from "./actions";

const label = "flex flex-col gap-1";

function Answer({ state }: { state: EmailChangeAnswer | null }) {
  if (!state) return null;
  return (
    <div role={state.ok ? "status" : "alert"} className={`flex flex-col gap-2 rounded-card border p-3 text-sm ${state.ok ? "border-success text-success" : "border-danger text-danger"}`} data-testid="email-change-answer">
      <p>{state.message}</p>
      {state.shown?.length ? (
        <ul className="flex flex-col gap-1 text-ink-soft" data-testid="email-change-dev">
          <li>Тестовый сайт: письма не уходят, вот что в них было.</li>
          {state.shown.map((s) => (
            <li key={s} className="font-mono text-xs break-all" data-letter>
              {s}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function FindForm({ disabled }: { disabled: boolean }) {
  const [state, form] = useAnswer<EmailChangeAnswer | null>(findAccountAction, null);
  return (
    <ActionForm {...form} keep className="flex flex-col gap-2" data-testid="email-change-find">
      <label className={label}>
        Прежняя почта аккаунта
        <input name="email" type="email" required maxLength={254} autoComplete="off" className={inputCls} />
      </label>
      <SubmitButton busy="check" className={btnCls} disabled={disabled}>
        Найти аккаунт
      </SubmitButton>
      <Answer state={state} />
    </ActionForm>
  );
}

export function StartForm({ account, basis, disabled }: { account: string; basis: readonly (readonly [string, string])[]; disabled: boolean }) {
  const [state, form] = useAnswer<EmailChangeAnswer | null>(startChangeAction, null);
  if (state?.ok) return <Answer state={state} />;
  return (
    <ActionForm {...form} keep className="flex flex-col gap-2" data-testid="email-change-start">
      <input type="hidden" name="account" value={account} />
      <label className={label}>
        Новая почта
        <input name="email" type="email" required maxLength={254} autoComplete="off" className={inputCls} />
      </label>
      <label className={label}>
        Как вы проверили, что аккаунт этого человека
        <select name="basis" required defaultValue="" className={inputCls}>
          <option value="" disabled>
            Выберите…
          </option>
          {basis.map(([code, text]) => (
            <option key={code} value={code}>
              {text}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        Номер обращения (необязательно; без имён и контактов)
        <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
      </label>
      <SubmitButton busy="send" className={btnCls} disabled={disabled}>
        Начать смену почты
      </SubmitButton>
      <Answer state={state} />
    </ActionForm>
  );
}

const STEPS = {
  approve: { action: approveChangeAction, cls: btnCls, busy: "save" },
  resend: { action: resendLetterAction, cls: btnGhostCls, busy: "send" },
  stop: { action: stopChangeAction, cls: btnGhostCls, busy: "wait" },
} as const;

/** Кнопка одного шага заявки: подтвердить, новое письмо, остановить. */
export function StepForm({ id, step, disabled = false, children }: { id: string; step: keyof typeof STEPS; disabled?: boolean; children: ReactNode }) {
  const s = STEPS[step];
  const [state, form] = useAnswer<EmailChangeAnswer | null>(s.action, null);
  return (
    <ActionForm {...form} className="flex flex-col gap-2" data-step={step}>
      <input type="hidden" name="id" value={id} />
      <SubmitButton busy={s.busy} className={s.cls} disabled={disabled}>
        {children}
      </SubmitButton>
      <Answer state={state} />
    </ActionForm>
  );
}
