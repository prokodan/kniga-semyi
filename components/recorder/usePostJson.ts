"use client";
// Л11c (#1459): postJson с языком экрана — тексты ошибок загрузки берутся из провайдера (в киоске он закреплён на ru),
// а не из <html lang> планшета. Функция стабильна (язык читается через ref): в зависимости эффектов её можно добавлять без перезапусков.
import { useCallback, useEffect, useRef } from "react";
import { useT } from "@/lib/i18n/client";
import { postJson } from "./upload";

export function usePostJson() {
  const { t } = useT();
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
  });
  return useCallback(<R,>(url: string, token: string, body: Record<string, unknown>) => postJson<R>(url, token, body, tRef.current), []);
}
