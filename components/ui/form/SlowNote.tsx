"use client";
// #2007: сервер молчит дольше обычного — говорим об этом. Для своих запросов (fetch); в SubmitButton уже встроено.
// Предел ожидания ставит запрос: signal: answerIn() из lib/net-error.ts — потом причина и кнопка снова живая.
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";

/** Через столько говорим «Дольше обычного» — раньше это лишняя тревога. */
export const SLOW_MS = 12_000;

export function useSlow(going: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!going) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [going]);
  return going && slow;
}

/** Ставится над кнопкой. busy — идёт ли отправка. */
export function SlowNote({ busy, className = "w-full text-left text-base" }: { busy: boolean; className?: string }) {
  const { t } = useT();
  return useSlow(busy) ? (
    <p role="status" data-testid="slow-note" className={className}>
      {t("act.slow")}
    </p>
  ) : null;
}
