"use client";
// «Ушли» со страницы записи: закрыли вкладку, свернули браузер, перешли на другую страницу сайта. Сервер собирает главу
// сразу, а не по таймеру: sendBeacon доходит и из закрывающейся вкладки. Вернулись и ответили — глава пересоберётся с ответом.
import { useCallback, useEffect, useRef, type RefObject } from "react";
import { createLeaveOnce, leaveBody } from "./leave-once";

function post(sessionId: string, said: object) {
  const url = `/api/sessions/${encodeURIComponent(sessionId)}/leave`;
  const body = JSON.stringify(said); // text/plain: beacon без заголовков и без preflight
  try {
    if (navigator.sendBeacon?.(url, body)) return;
  } catch {
    // нет beacon — ниже fetch keepalive
  }
  void fetch(url, { method: "POST", body, keepalive: true }).catch(() => {});
}

/** Возвращает отметку «рассказ записан»: о каждом рассказе серверу говорим не больше одного раза. */
export function useLeave({ token, session, onFollowup }: { token: string; session: RefObject<string | null>; onFollowup: boolean }): (storyId: string) => void {
  const answered = useRef<string | null>(null);
  const say = useRef(() => {});
  useEffect(() => {
    say.current = () => {
      if (!session.current) return;
      const said = leaveBody({ token, onFollowup, answered: answered.current });
      if (!said) return;
      answered.current = null;
      post(session.current, said);
    };
  }, [onFollowup, session, token]);

  useEffect(() => {
    // #965: при закрытии вкладки приходят и hidden, и pagehide — «ушли» шлём один раз, до следующего visible. Экран
    // сменился на уточнение или с него — счёт заново
    const once = createLeaveOnce(() => say.current());
    const onVisibility = () => (document.visibilityState === "hidden" ? once.leave() : once.back());
    const leave = () => once.leave();
    const back = () => once.back();
    window.addEventListener("pagehide", leave);
    window.addEventListener("pageshow", back);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("pageshow", back);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [onFollowup]);

  // Переход на другую страницу сайта (к книге, к главе): вкладка та же — ни hidden, ни pagehide не будет
  useEffect(() => () => say.current(), []);

  return useCallback((storyId: string) => {
    answered.current = storyId;
  }, []);
}
