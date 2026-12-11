"use client";
// #838: сбой корневого layout (app/error.tsx его не ловит) — тёплая страница вместо «Application error». Файл заменяет layout,
// поэтому свои <html> и <body> и свой импорт globals.css: токены (bg-paper, text-ink, bg-seal…) те же, что везде.
// Без next/navigation, next/link и общих компонентов — в сломанном корне их контекста может не быть: обычные ссылки (полная
// перезагрузка), классы кнопок и карточки — строками из components/ui. Подробности — только в консоль (digest для логов Vercel).
import "./globals.css";
import { useEffect } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { reportClientError } from "@/lib/observability/client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[global-error]", error.digest ?? "", error.message);
    reportClientError(error, "global-error"); // Т11
  }, [error]);
  return (
    <html lang="ru">
      <body className="min-h-dvh">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-12" data-testid="global-error">
          {/* Ф1: системные страницы — только по-русски (конкурс окончен) */}
          <p className="text-sm tracking-widest text-muted uppercase">Книга семьи</p>
          <section className={cardCls("paper", "lg", "flex flex-col gap-4")}>
            <h1 className="font-serif text-3xl leading-tight">Что-то пошло не так</h1>
            <div className="flex flex-col gap-2 text-elder text-ink-soft">
              <p>Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены.</p>
              <p>Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке, которую вам присылали.</p>
            </div>
          </section>
          <div className="flex flex-col gap-3">
            <button type="button" className={buttonCls("primary", "lg", MAIN)} onClick={reset}>
              Попробовать ещё раз
            </button>
            {/* global-error заменяет корневой layout: роутера Next здесь может не быть — нужен полный переход, не next/link */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={buttonCls("quiet", "md", "button")}>
              На главную
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
