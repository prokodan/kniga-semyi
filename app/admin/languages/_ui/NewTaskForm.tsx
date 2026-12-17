"use client";
// Л2e (#1306): «Создать задание носителю» — язык (и тип) выбраны заранее кнопкой на экране; ссылка показывается один раз.
// Л4d: realLabel — вторая кнопка «моделью · ≈ $…» (real=1; «Живой диалог»): по умолчанию — заглушка ИИ, бесплатно.
import { useActionState } from "react";
import { newTaskAction, type NewTaskState } from "../actions";

const btn = "flex min-h-12 items-center justify-center rounded-button bg-ink px-4 text-sm font-medium text-paper disabled:opacity-60";

export function NewTaskForm(props: { lang: string; type: string; label: string; persona?: string; block?: string; realLabel?: string; testId?: string }) {
  const [state, action, pending] = useActionState<NewTaskState, FormData>(newTaskAction, { kind: "idle" });
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="lang" value={props.lang} />
      <input type="hidden" name="type" value={props.type} />
      {props.persona ? <input type="hidden" name="persona" value={props.persona} /> : null}
      {props.block ? <input type="hidden" name="block" value={props.block} /> : null}
      <div className="flex flex-wrap items-center gap-2">
        <input name="reviewer" placeholder="Имя носителя (храним инициалы)" className="min-h-12 flex-1 rounded-button border border-line bg-paper px-3 text-sm" />
        <button type="submit" className={btn} disabled={pending} data-testid={props.testId ?? `new-task-${props.type}-${props.lang}`}>
          {pending ? "Создаём…" : props.label}
        </button>
        {props.realLabel ? (
          <button
            type="submit"
            name="real"
            value="1"
            className="flex min-h-12 items-center justify-center rounded-button border border-line bg-paper px-4 text-sm font-medium disabled:opacity-60"
            disabled={pending}
            data-testid={`${props.testId ?? `new-task-${props.type}-${props.lang}`}-real`}
          >
            {props.realLabel}
          </button>
        ) : null}
      </div>
      {state.kind === "ok" ? (
        <p className="rounded-card border border-line bg-linen p-3 text-sm" data-testid="new-task-ok">
          Ссылка ({state.cards} карт., {state.what}) — покажем один раз:{" "}
          <a className="break-all underline" href={state.url} target="_blank" rel="noreferrer" data-testid="new-task-url">
            {state.url}
          </a>
          {state.note ? <span className="mt-1 block text-ink-soft">Материал: {state.note}.</span> : null}
        </p>
      ) : state.kind === "err" ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
