"use client";
// Л2e (#1306): «Создать задание носителю» — язык (и тип) выбраны заранее кнопкой на экране; ссылка показывается один раз.
import { useActionState } from "react";
import { newTaskAction, type NewTaskState } from "../actions";

const btn = "flex min-h-12 items-center justify-center rounded-button bg-ink px-4 text-sm font-medium text-paper disabled:opacity-60";

export function NewTaskForm(props: { lang: string; type: string; label: string; persona?: string; testId?: string }) {
  const [state, action, pending] = useActionState<NewTaskState, FormData>(newTaskAction, { kind: "idle" });
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="lang" value={props.lang} />
      <input type="hidden" name="type" value={props.type} />
      {props.persona ? <input type="hidden" name="persona" value={props.persona} /> : null}
      <div className="flex flex-wrap items-center gap-2">
        <input name="reviewer" placeholder="Имя носителя (храним инициалы)" className="min-h-12 flex-1 rounded-button border border-line bg-paper px-3 text-sm" />
        <button type="submit" className={btn} disabled={pending} data-testid={props.testId ?? `new-task-${props.type}-${props.lang}`}>
          {pending ? "Создаём…" : props.label}
        </button>
      </div>
      {state.kind === "ok" ? (
        <p className="rounded-card border border-line bg-linen p-3 text-sm" data-testid="new-task-ok">
          Ссылка ({state.cards} карт., {state.what}) — покажем один раз:{" "}
          <a className="break-all underline" href={state.url} target="_blank" rel="noreferrer" data-testid="new-task-url">
            {state.url}
          </a>
        </p>
      ) : state.kind === "err" ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
