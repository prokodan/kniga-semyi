"use client";
// #838: сбой корневого layout (app/error.tsx его не ловит) — тёплая страница вместо «Application error». Файл заменяет layout,
// поэтому свои <html> и <body> и свой импорт globals.css: токены (bg-paper, text-ink, bg-seal…) те же, что везде.
// Без next/navigation, next/link и общих компонентов — в сломанном корне их контекста может не быть: обычные ссылки (полная
// перезагрузка), классы кнопок и карточки — строками из components/ui. Подробности — только в консоль (digest для логов Vercel).
import "./globals.css";
import { useEffect, useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { LOCALE_COOKIE, pickLocale } from "@/lib/i18n/locales";
import { six, type SixKey } from "@/lib/i18n/six";
import { isNetError } from "@/lib/net-error";
import { reportClientError } from "@/lib/observability/client";

/** Корневой layout сломан — провайдера языка нет: берём cookie ui_locale прямо из документа (нет cookie — русский, как было). */
function cookieLocale() {
  const m = typeof document === "undefined" ? null : new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`).exec(document.cookie);
  return pickLocale(m ? decodeURIComponent(m[1]!) : null, null);
}

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const locale = cookieLocale();
  const t = (key: SixKey) => six(locale, key); // П3 № 6: словарь мог и не загрузиться — строки здесь свои
  const [net] = useState(() => isNetError(error)); // #1929: как в app/error.tsx
  useEffect(() => {
    console.error("[global-error]", error.digest ?? "", error.message);
    reportClientError(error, "global-error"); // Т11
  }, [error]);
  return (
    <html lang={locale}>
      <body className="min-h-dvh">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-5 py-12" data-testid="global-error">
          <p className="text-sm tracking-widest text-muted uppercase">{t("acc.eyebrow")}</p>
          <section className={cardCls("paper", "lg", "flex flex-col gap-4")}>
            <h1 className="font-serif text-3xl leading-tight">{t(net ? "acc.error.net.title" : "acc.error.title")}</h1>
            <div className="flex flex-col gap-2 text-elder text-ink-soft">
              <p>{t(net ? "acc.error.net.p1" : "acc.error.p1")}</p>
              <p>{t(net ? "acc.error.net.p2" : "acc.error.p2g")}</p>
            </div>
          </section>
          <div className="flex flex-col gap-3">
            <button type="button" className={buttonCls("primary", "lg", MAIN)} onClick={reset}>
              {t("acc.lost.retry")}
            </button>
            {/* global-error заменяет корневой layout: роутера Next здесь может не быть — нужен полный переход, не next/link */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={buttonCls("quiet", "md", "button")}>
              {t("acc.lost.home")}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
