// 3А: опасная кнопка админки в два нажатия — сначала вопрос с последствием, потом «Да, …». Обычные <details> и форма: работает и до
// загрузки скриптов. Сервер проверяет ответ сам (confirmed в app/admin/_lib/confirm.ts): старая открытая вкладка без вопроса не сработает.
import type { ReactNode } from "react";
import { ActionForm, SubmitButton, type BusyVerb, type FormAction } from "@/components/ui/form";
import { btnCls, btnGhostCls } from "./ui";

export function Confirm(p: {
  action: FormAction;
  /** Кнопка, которая открывает вопрос */
  label: ReactNode;
  /** Что произойдёт и можно ли вернуть */
  question: ReactNode;
  /** «Да, …» — само действие */
  yes: string;
  busy?: BusyVerb;
  /** Скрытые поля формы */
  fields?: Readonly<Record<string, string>>;
  /** Поля, которые заполняет сотрудник: причина, отметка */
  children?: ReactNode;
  testId?: string;
}) {
  return (
    <details className="disclosure" data-testid={p.testId}>
      <summary className={`press ${btnGhostCls}`}>{p.label}</summary>
      <ActionForm action={p.action} className="disclosure-body mt-2 flex flex-col items-start gap-3 rounded-card bg-paper-deep p-3 text-base">
        {Object.entries(p.fields ?? {}).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <input type="hidden" name="confirm" value="yes" />
        <div className="flex flex-col gap-1">{p.question}</div>
        {p.children}
        <SubmitButton busy={p.busy} className={btnCls}>
          {p.yes}
        </SubmitButton>
      </ActionForm>
    </details>
  );
}
