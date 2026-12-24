"use client";
// Ц4: переход между режимами планшета — всегда целой страницей. Так экран рисует сервер (он помнит режим и день), а в памяти вкладки
// не остаётся списков, к которым вернула бы кнопка «Назад».
import { useCallback } from "react";
import { kioskLangCookie } from "@/lib/centers/kiosk/lang";

export function useLeave() {
  return useCallback((to: string, opts: { forgetLang?: boolean } = {}) => {
    if (opts.forgetLang) document.cookie = kioskLangCookie(null);
    window.location.assign(to);
  }, []);
}

export interface KioskAnswer {
  ok: boolean;
  status: number;
  error?: string;
  left?: number;
  minutes?: number;
  center?: string;
  volunteer?: string;
  day?: boolean;
  ids?: string[];
}

/** Запрос экрана киоска: ответ с кодом ошибки, слова подбирает экран на языке старейшины. status 0 — нет сети. */
export async function ask(url: string, body?: unknown, method = "POST"): Promise<KioskAnswer> {
  try {
    const res = await fetch(url, {
      method,
      cache: "no-store",
      ...(body === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<KioskAnswer>;
    return { ...data, ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}
