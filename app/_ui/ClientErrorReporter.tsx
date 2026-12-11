"use client";
// Т11: включает ловушки ошибок браузера (window.onerror, unhandledrejection), если на сервере задан SENTRY_DSN (enabled — из layout).
// Без DSN — ничего не подписывает и не отправляет.
import { useEffect } from "react";
import { enableClientReporting, installClientHandlers } from "@/lib/observability/client";

export function ClientErrorReporter({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    if (!enabled) return;
    enableClientReporting(true);
    const off = installClientHandlers();
    return () => {
      off();
      enableClientReporting(false);
    };
  }, [enabled]);
  return null;
}
