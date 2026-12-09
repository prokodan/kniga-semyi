"use client";
// А1б: «Перевыпустить ссылку» — причина обязательна (журнал доступа + тревога в бот). Новая ссылка приходит в ответе
// server action и показывается здесь один раз: обновили страницу — её больше нет (в базе только хэш).
import { useActionState, useState } from "react";
import { inputCls } from "@/components/admin/ui";
import { REASON_CODES, REASON_RU } from "@/lib/privacy/config";

export type ReissueState = { ok: boolean; message: string; link?: string } | null;
type ReissueAction = (prev: ReissueState, fd: FormData) => Promise<ReissueState>;

export function ReissueForm({ familyId, action }: { familyId: string; action: ReissueAction }) {
  const [state, run, pending] = useActionState(action, null);
  const [copied, setCopied] = useState(false);
  return (
    <details className="disclosure text-sm" data-reissue={familyId}>
      <summary className="flex min-h-12 cursor-pointer items-center underline-offset-4 hover:underline">Перевыпустить ссылку</summary>
      {state?.ok && state.link ? (
        <div className="disclosure-body flex flex-col gap-2 rounded-card bg-paper-deep p-3" data-reissued>
          <p>{state.message}</p>
          <p className="text-warning">Новая ссылка — показываем один раз. Скопируйте и отправьте семье; старая больше не открывается.</p>
          <input readOnly value={state.link} className={`${inputCls} font-mono`} data-new-link onFocus={(e) => e.currentTarget.select()} />
          <button
            type="button"
            className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4"
            onClick={() => {
              void navigator.clipboard?.writeText(state.link!).then(() => setCopied(true));
            }}
          >
            {copied ? "Скопировано" : "Скопировать ссылку"}
          </button>
        </div>
      ) : (
        <form action={run} className="disclosure-body flex flex-col gap-2 rounded-card bg-paper-deep p-3">
          <input type="hidden" name="family" value={familyId} />
          <p className="text-ink-soft">
            Семья получит новую ссылку, все старые (и QR с ними) перестанут открываться — книга и записи остаются. Запись — в журнал
            доступа, тревога — сразу в бот. Для утечки ссылки или по просьбе семьи.
          </p>
          <label className="flex flex-col gap-1">
            Причина
            <select name="reason" required defaultValue="" className={inputCls}>
              <option value="" disabled>
                Выберите причину…
              </option>
              {REASON_CODES.map((c) => (
                <option key={c} value={c}>
                  {REASON_RU[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            Номер обращения или issue (необязательно; без имён и контактов)
            <input name="ticket" maxLength={40} placeholder="#123" className={inputCls} />
          </label>
          {state && !state.ok ? <p className="text-danger">{state.message}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="flex min-h-12 items-center justify-center rounded-button border border-danger bg-paper px-4 text-danger disabled:opacity-60"
          >
            {pending ? "Перевыпускаем…" : "Перевыпустить ссылку"}
          </button>
        </form>
      )}
    </details>
  );
}
