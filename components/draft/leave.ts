"use client";
// #1964: «Уйти без сохранения?» — правка главы и абзаца не пропадает от случайного нажатия. Закрытие и перезагрузка вкладки —
// вопрос браузера (beforeunload), ссылки страницы и «Назад» телефона — наш вопрос на языке интерфейса.
import { useEffect, useRef } from "react";

type Click = Pick<MouseEvent, "button" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">;

/** Уведёт ли нажатие на ссылку с этой страницы (новая вкладка, скачивание и якорь — нет). Чистая функция — для теста. */
export function leavesPage(e: Click, a: { href: string; target?: string; download?: boolean }, here: string): boolean {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  if (a.download || (a.target && a.target !== "_self")) return false;
  try {
    const to = new URL(a.href, here);
    const from = new URL(here);
    if (!/^https?:$/.test(to.protocol)) return false; // tel:, mailto: — страница остаётся
    return to.origin !== from.origin || to.pathname !== from.pathname || to.search !== from.search;
  } catch {
    return false;
  }
}

/**
 * Пока `dirty` — переспросить перед уходом. Возвращает `release()`: правку сохранили, дальше уходим без вопроса.
 * «Назад»: первая правка кладёт в историю ещё одну запись этой же страницы; «Назад» снимает её, и мы успеваем спросить.
 */
export function useLeaveGuard(dirty: boolean, question: string) {
  const state = useRef({ dirty, question, free: false, extra: false });
  useEffect(() => {
    const s = state.current;
    s.dirty = dirty;
    s.question = question;
    if (dirty) s.free = false;
    if (dirty && !s.extra) {
      s.extra = true;
      window.history.pushState(window.history.state, "", window.location.href);
    }
  }, [dirty, question]);

  useEffect(() => {
    const s = state.current;
    const ask = () => s.dirty && !s.free;
    const unload = (e: BeforeUnloadEvent) => {
      if (!ask()) return;
      e.preventDefault();
      e.returnValue = ""; // старые Safari и Chrome спрашивают только так
    };
    const click = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !ask() || !leavesPage(e, { href: a.href, target: a.target, download: a.hasAttribute("download") }, window.location.href)) return;
      if (window.confirm(s.question)) {
        s.free = true;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };
    const back = () => {
      if (!s.extra) return;
      s.extra = false;
      if (ask() && !window.confirm(s.question)) {
        s.extra = true;
        window.history.pushState(window.history.state, "", window.location.href);
        return;
      }
      s.free = true;
      window.history.back(); // запись-двойник снята — теперь туда, куда шли
    };
    window.addEventListener("beforeunload", unload);
    window.addEventListener("popstate", back);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("popstate", back);
      document.removeEventListener("click", click, true);
    };
  }, []);

  return () => {
    state.current.free = true;
  };
}
