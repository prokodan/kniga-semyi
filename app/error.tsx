"use client";
// #824: сбой рендера — своя тёплая страница вместо «Application error». Подробности — только в консоль (digest для логов Vercel).
import { useEffect } from "react";
import { useT } from "@/lib/i18n/client";
import { reportClientError } from "@/lib/observability/client";
import { LostPage } from "./_ui/LostPage";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useT();
  useEffect(() => {
    console.error("[error]", error.digest ?? "", error.message);
    reportClientError(error, "error-boundary"); // Т11: без DSN — пустой вызов; текст и путь обезличиваются в lib/observability/scrub
  }, [error]);
  return (
    <LostPage title={t("acc.error.title")} onRetry={reset}>
      <p>{t("acc.error.p1")}</p>
      <p>{t("acc.error.p2")}</p>
    </LostPage>
  );
}
