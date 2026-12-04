"use client";
// U1 (#770, флаг book_nav): возврат в оглавление — к прежнему месту прокрутки. Хаб запоминает прокрутку, когда уходят по
// ссылке с data-scroll-save (глава, плитка), и возвращает её, когда открывают хаб снова в той же вкладке. Нет памяти
// (новая вкладка, другой браузер) — работает якорь #toc-<раздел> у «← Оглавление».
import { useEffect } from "react";

export function ScrollMemory({ storageKey }: { storageKey: string }) {
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = sessionStorage.getItem(storageKey);
      sessionStorage.removeItem(storageKey);
    } catch {
      saved = null; // хранилище недоступно (приватный режим) — остаётся якорь
    }
    const y = saved ? Number(saved) : NaN;
    if (Number.isFinite(y) && y > 0) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior }));

    const save = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("[data-scroll-save]");
      if (!a) return;
      try {
        sessionStorage.setItem(storageKey, String(Math.round(window.scrollY)));
      } catch {
        // без памяти — вернёт якорь
      }
    };
    document.addEventListener("click", save, true);
    return () => document.removeEventListener("click", save, true);
  }, [storageKey]);
  return null;
}
