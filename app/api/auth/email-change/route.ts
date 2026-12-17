// S1в (#978): POST /api/auth/email-change { email } — смена почты, шаг 1: два кода — на прежний адрес и на новый (10 минут).
// 202 { resendAfterSec, devCodes? } — devCodes { old, new } только адаптер dev вне Production (staging, локально).
// Занят ли новый адрес другим аккаунтом, ответ не выдаёт: это выяснится на шаге 2, когда человек докажет, что ящик его.
// Флаг accounts_v1; выключен — 404; нужен вход (401) и Origin этого же хоста.
import { headers } from "next/headers";
import { clientIp, devCodeAllowed } from "@/lib/auth/server";
import { body, json, mailFailed, serverError, signedIn, str } from "../_lib/http";
import { apiT, waitText } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const s = await signedIn(req);
  if ("response" in s) return s.response;
  try {
    const b = await body(req);
    const r = await s.me.service.requestEmailChange({ session: s.me, newEmail: str(b.email), ip: clientIp(await headers()) });
    if (r.ok) return json({ resendAfterSec: r.resendAfterSec, ...(r.shown && devCodeAllowed() ? { devCodes: r.shown } : {}) }, 202);
    switch (r.error) {
      case "invalid_email":
        return json({ error: r.error, message: (await apiT())("api.auth.badEmail") }, 400);
      case "same_email":
        return json({ error: r.error, message: (await apiT())("api.auth.sameEmail") }, 400);
      case "rate_limited":
        return json({ error: r.error, retryAfterSec: r.retryAfterSec, message: (await apiT())("api.tooOften", { time: waitText(await apiT(), r.retryAfterSec) }) }, 429);
      case "mail_failed":
        return mailFailed(r.kind);
    }
  } catch (e) {
    return serverError(e);
  }
}
