"use client";
// Т12 (#1131): страница семьи сообщает браузерному отчётчику ошибок «чья это книга» — только первые 8 знаков id семьи
// (shortFamilyId на сервере; полный uuid и токен в отчёт не попадают). Ничего не рисует. Без SENTRY_DSN отчётчик выключен — вызов пуст.
import { useEffect } from "react";
import { setClientFamily } from "@/lib/observability/client";

export function ClientFamily({ id }: { id: string | null }) {
  useEffect(() => {
    setClientFamily(id);
    return () => setClientFamily(null);
  }, [id]);
  return null;
}
