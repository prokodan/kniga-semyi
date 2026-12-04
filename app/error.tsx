"use client";
// #824: сбой рендера — своя тёплая страница вместо «Application error». Подробности — только в консоль (digest для логов Vercel).
import { useEffect } from "react";
import { LostPage } from "./_ui/LostPage";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[error]", error.digest ?? "", error.message);
  }, [error]);
  return (
    <LostPage title="Что-то пошло не так" onRetry={reset}>
      <p>Страница не открылась — это сбой на нашей стороне, не ваш. Записи и главы сохранены.</p>
      <p>Попробуйте ещё раз через минуту. Если не получится — откройте книгу заново по ссылке.</p>
    </LostPage>
  );
}
