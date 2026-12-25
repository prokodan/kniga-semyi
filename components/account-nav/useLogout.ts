"use client";
// #1928: «Выйти» — в кабинете, в меню кружка и на странице передачи книги. Уходим со страницы, только когда сервер ответил, что сессия
// закрыта: без связи человек остаётся в аккаунте, и сказать «вышли» нельзя — чужие увидят книги на общем телефоне.
import { useState, useTransition } from "react";

/** Сессия этого браузера закрыта — true; обрыв связи или отказ сервера — false. */
export async function logout(): Promise<boolean> {
  const res = await fetch("/api/auth/logout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
  return res?.ok === true;
}

/** then — куда дальше после выхода; не вышло — failed, кнопка снова нажимается. */
export function useLogout(then: () => void) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [going, start] = useTransition(); // «Выходим…» — пока не открылась следующая страница
  const leave = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await logout();
    if (ok) start(then);
    setFailed(!ok);
    setBusy(false);
  };
  return { busy: busy || going, failed, leave };
}
