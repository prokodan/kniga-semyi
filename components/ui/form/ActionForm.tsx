"use client";
// #2005: <form action={действие}>, у которой неудача видна рядом с кнопкой, а введённое остаётся. У простой формы React обрыв связи уводит
// на экран ошибки и стирает поля. Без JavaScript работает как прежняя форма: action на месте.
import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";
import { startTransition, useState, useTransition, type ComponentProps, type SubmitEvent } from "react";
import { requestFormReset } from "react-dom";
import { failKind } from "@/lib/net-error";
import { reportClientError } from "@/lib/observability/client";
import { FailNote } from "./FailNote";
import { FormFailContext, type FormFail } from "./context";

export type FormAction = (fd: FormData) => void | Promise<void>;

/**
 * Одна отправка: null — получилось, вид отказа — не получилось. Переход на другую страницу (redirect, notFound) и устаревшую после выкладки
 * страницу отдаём дальше, Next разберёт их сам.
 */
export async function runAction(action: FormAction, data: FormData): Promise<FormFail["kind"] | null> {
  try {
    await action(data);
    return null;
  } catch (error) {
    unstable_rethrow(error);
    if (unstable_isUnrecognizedActionError(error)) throw error;
    const kind = failKind(error);
    if (kind === "fail") reportClientError(error, "form");
    return kind;
  }
}

type Props = Omit<ComponentProps<"form">, "action"> & {
  action: FormAction;
  /** Чем отправлять, когда JavaScript есть (useAnswer); нет — тем же action */
  send?: FormAction;
  /** Не очищать поля и после ответа: отказ сервера показан рядом, написанное остаётся */
  keep?: boolean;
};

export function ActionForm({ action, send = action, keep = false, onSubmit, children, ...rest }: Props) {
  const [fail, setFail] = useState<FormFail | null>(null);
  const [pending, start] = useTransition();

  function submit(e: SubmitEvent<HTMLFormElement>) {
    onSubmit?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    if (pending) return; // второе нажатие, пока идёт первое
    const form = e.currentTarget;
    const submitter = e.submitter;
    const data = new FormData(form, submitter);
    setFail(null);
    start(async () => {
      const kind = await runAction(send, data);
      startTransition(() => {
        if (kind) setFail({ kind, by: submitter?.dataset.submit ?? null });
        else if (!keep && form.isConnected) requestFormReset(form); // как у обычной формы: после удачи поля снова пустые
      });
    });
  }

  return (
    <FormFailContext value={fail}>
      <form {...rest} action={action} onSubmit={submit}>
        {children}
        {fail && fail.by === null && <FailNote kind={fail.kind} />}
      </form>
    </FormFailContext>
  );
}
