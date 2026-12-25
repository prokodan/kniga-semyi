"use client";
// #2005: общая кнопка отправки. Пока действие идёт — серая, не нажимается второй раз и говорит, что делает: «Сохраняем…». Ширина не меняется.
// Ставится на место <button type="submit" className=…> внутри <form action={действие}> или <ActionForm>: классы, name / value, data-testid — прежние.
// Свой запрос вместо действия формы (fetch) — передайте pending. Сервер защищает от повтора сам: эта кнопка его не заменяет.
import { useContext, useEffect, useId, useState, type ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { useT } from "@/lib/i18n/client";
import type { Key } from "@/lib/i18n/dict/ru";
import { FailNote } from "./FailNote";
import { FormFailContext } from "./context";

/** Что делаем, пока идёт отправка. */
export type BusyVerb = "wait" | "save" | "send" | "create" | "add" | "delete" | "open" | "check";

const BUSY: Readonly<Record<BusyVerb, Key>> = {
  wait: "act.busy.wait",
  save: "act.busy.save",
  send: "act.busy.send",
  create: "act.busy.create",
  add: "act.busy.add",
  delete: "act.busy.delete",
  open: "act.busy.open",
  check: "act.busy.check",
};

/** Через столько говорим «Дольше обычного» — раньше это лишняя тревога. */
export const SLOW_MS = 12_000;

export type SubmitButtonProps = ComponentProps<"button"> & {
  busy?: BusyVerb;
  /** Идёт ли отправка — если форма отправляет сама (fetch, useActionState в родителе). Без него кнопка смотрит на свою форму. */
  pending?: boolean;
};

/** Нажата ли именно эта кнопка: в форме с «Да» и «Нет» слово меняется только у нажатой. */
export function isPressed(data: FormData | null, name?: string, value?: ComponentProps<"button">["value"]): boolean {
  if (!name || !data) return true;
  return data.getAll(name).some((v) => v === String(value ?? ""));
}

export function SubmitButton({ busy = "wait", pending, disabled, className = "", style, onClick, children, type = "submit", ...rest }: SubmitButtonProps) {
  const { t } = useT();
  const id = useId();
  const status = useFormStatus();
  const fail = useContext(FormFailContext);
  const [width, setWidth] = useState<number>();
  const [slow, setSlow] = useState(false);

  const going = pending ?? status.pending;
  const mine = going && (pending !== undefined || isPressed(status.data, rest.name, rest.value));
  const failed = !going && fail?.by === id ? fail : null;

  useEffect(() => {
    if (!mine) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [mine]);

  return (
    <>
      {failed && <FailNote kind={failed.kind} />}
      {mine && slow && (
        <p role="status" className="w-full text-left text-base">
          {t("act.slow")}
        </p>
      )}
      <button
        {...rest}
        type={type}
        data-submit={id}
        disabled={disabled || going}
        aria-busy={mine || undefined}
        style={mine && width ? { ...style, minWidth: width } : style}
        className={className.includes("disabled:opacity-") ? className : `${className} disabled:opacity-50`.trim()}
        onClick={(e) => {
          setWidth(e.currentTarget.offsetWidth);
          onClick?.(e);
        }}
      >
        {mine ? t(BUSY[busy]) : failed ? t("act.again") : children}
      </button>
    </>
  );
}
