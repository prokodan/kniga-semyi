"use client";
// #824: сбой рендера — своя тёплая страница вместо «Application error». Подробности — только в консоль (digest для логов Vercel).
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/client";
import { isNetError } from "@/lib/net-error";
import { reportClientError } from "@/lib/observability/client";
import { LostPage } from "./_ui/LostPage";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useT();
  const [net] = useState(() => isNetError(error)); // #1929: пропал интернет — это не сбой у нас, и сказать надо про интернет
  useEffect(() => {
    console.error("[error]", error.digest ?? "", error.message);
    reportClientError(error, "error-boundary"); // Т11: без DSN — пустой вызов; текст и путь обезличиваются в lib/observability/scrub
  }, [error]);
  return (
    <LostPage title={t(net ? "acc.error.net.title" : "acc.error.title")} onRetry={reset}>
      <p>{t(net ? "acc.error.net.p1" : "acc.error.p1")}</p>
      <p>{t(net ? "acc.error.net.p2" : "acc.error.p2")}</p>
    </LostPage>
  );
}
