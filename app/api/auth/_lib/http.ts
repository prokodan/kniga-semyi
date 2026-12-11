import "server-only";
// S1б: общие куски ручек входа — флаг, Origin, порт, ответы без кэша. Тексты — тёплым языком, на «вы»;
// ни одна ошибка не говорит, есть ли аккаунт с такой почтой.
import { NextResponse } from "next/server";
import { accountsOn, authService, currentAccount, sameOrigin } from "@/lib/auth/server";
import type { AuthService, CurrentSession } from "@/lib/auth/service";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

/** Флаг, Origin и окружение; null — можно работать, иначе готовый ответ. */
export function gate(req: Request): { service: AuthService } | { response: NextResponse } {
  if (!accountsOn()) return { response: json({ error: "not_found" }, 404) };
  if (!sameOrigin(req)) return { response: json({ error: "forbidden", message: "Откройте страницу входа ещё раз." }, 403) };
  const a = authService();
  if (!a.ok) {
    // имена переменных — в лог сервера (не значения), человеку — понятная фраза
    console.error("[auth] вход не настроен:", a.reason, (a.missing ?? []).join(", "));
    return { response: json({ error: "unavailable", message: "Вход по почте пока не работает. Откройте книгу по ссылке из сообщения." }, 503) };
  }
  return { service: a.service };
}

/** S1в: ручки «Безопасность» — флаг, Origin и вошедший аккаунт (сессия из cookie). Нет входа — 401, тёплым текстом. */
export async function signedIn(req: Request): Promise<{ me: CurrentSession & { service: AuthService } } | { response: NextResponse }> {
  const g = gate(req);
  if ("response" in g) return g;
  const me = await currentAccount();
  if (!me) return { response: json({ error: "unauthorized", message: "Сессия закончилась. Войдите ещё раз." }, 401) };
  return { me };
}

export async function body(req: Request): Promise<Record<string, unknown>> {
  try {
    const b: unknown = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export const str = (v: unknown) => (typeof v === "string" ? v : "");

export function minutes(sec: number): string {
  const m = Math.max(1, Math.ceil(sec / 60));
  return sec < 60 ? `${Math.max(1, sec)} с` : `${m} мин`;
}

export function serverError(e: unknown) {
  console.error("[auth]", e instanceof Error ? e.message.slice(0, 200) : "ошибка");
  reportServerError(e, "auth");
  return json({ error: "internal", message: "Что-то пошло не так. Попробуйте ещё раз через минуту." }, 500);
}

/** Письмо не ушло (SMTP): понятная фраза и код ответа. Без адреса и ответа сервера. */
export function mailFailed(kind: "rejected" | "temporary" | "failed") {
  return kind === "rejected"
    ? json({ error: "mail_rejected", message: "Письмо на этот адрес не доставить. Проверьте, нет ли опечатки в почте." }, 422)
    : json({ error: "mail_unavailable", message: "Почта сейчас не отвечает. Попробуйте ещё раз через минуту." }, 503);
}
