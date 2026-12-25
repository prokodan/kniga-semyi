"use client";
// Скрытый ключ повтора (#1923). Пока форма открыта, ключ один: двойное нажатие и «Попробовать ещё раз» после обрыва — то же самое действие.
// Открыли форму заново, в том числе кнопкой «Назад», — ключ новый: второй подарок не примут за повтор первого.
import { useEffect, useState } from "react";

const next = (old: string) => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : old);

/**
 * value — ключ с сервера (randomUUID()): с ним форма работает и без JavaScript. Форма осталась на экране после ответа — дайте key = id
 * созданного (useLast, #2051): следующая отправка будет новой, а повтор после отказа — тем же действием.
 */
export function RepeatKey({ name = "id", value = "" }: { name?: string; value?: string }) {
  const [key, setKey] = useState(value);
  useEffect(() => {
    const renew = () => setKey(next(value));
    const back = (e: PageTransitionEvent) => e.persisted && renew();
    renew();
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [value]);
  return <input type="hidden" name={name} value={key} />;
}
