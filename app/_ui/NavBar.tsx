"use client";
// #2004: одна полоска перехода на весь сайт. Нажали ссылку, сервер думает — через 180 мс сверху видно, что нажатие принято.
// Пока перехода нет или он быстрый, разметки нет совсем. Стили — .nav-bar в app/globals.css.
import { useEffect, useState, useTransition } from "react";
import { useT } from "@/lib/i18n/client";
import { leavesPage, NAV_DELAY_MS, NAV_EVENT, NAV_GIVE_UP_MS } from "@/lib/nav-bar";

export function NavBar() {
  const { t } = useT();
  const [inApp, startTransition] = useTransition();
  const [, setTurn] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [late, setLate] = useState(false);

  useEffect(() => {
    // Тот же переход React, что и у Next: inApp держится, пока новая страница не встала на место
    const onNav = () => startTransition(() => setTurn((n) => n + 1));
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      // После обработчиков React: ссылку Next он уже отменил, и она придёт событием выше
      setTimeout(() => {
        const link = a?.href ? { href: a.href, target: a.target, download: a.hasAttribute("download") } : null;
        if (leavesPage(e, link, location.href)) setLeaving(true);
      }, 0);
    };
    // «Назад» достаёт страницу из памяти браузера такой, какой её оставили
    const reset = () => setLeaving(false);
    window.addEventListener(NAV_EVENT, onNav);
    window.addEventListener("click", onClick);
    window.addEventListener("pageshow", reset);
    window.addEventListener("pagehide", reset);
    return () => {
      window.removeEventListener(NAV_EVENT, onNav);
      window.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", reset);
      window.removeEventListener("pagehide", reset);
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const id = setTimeout(() => setLeaving(false), NAV_GIVE_UP_MS);
    return () => clearTimeout(id);
  }, [leaving]);

  const waiting = inApp || leaving;
  useEffect(() => {
    if (!waiting) return;
    const id = setTimeout(() => setLate(true), NAV_DELAY_MS);
    return () => {
      clearTimeout(id);
      setLate(false);
    };
  }, [waiting]);

  if (!waiting || !late) return null;
  return <div role="progressbar" aria-label={t("act.busy.open")} data-testid="nav-bar" className="nav-bar" />;
}
