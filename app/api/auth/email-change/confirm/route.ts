// S1в (#978): POST /api/auth/email-change/confirm { oldCode, newCode } — смена почты, шаг 2: оба кода сразу.
// 200 { ok, masked } — почта аккаунта новая, остальные сессии отозваны, прежнему адресу ушло уведомление;
// 401 { error: wrong | expired | locked | invalid, left? }; 409 taken (адрес уже у другого аккаунта); 429 при лимите IP.
// Флаг accounts_v1; выключен — 404; нужен вход (401) и Origin этого же хоста; подтвердить может только тот браузер, что просил.
import { headers } from "next/headers";
import { clientIp } from "@/lib/auth/server";
import { body, json, serverError, signedIn, str } from "../../_lib/http";
import { apiT, waitText } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const s = await signedIn(req);
  if ("response" in s) return s.response;
  try {
    const b = await body(req);
    const r = await s.me.service.confirmEmailChange({ session: s.me, oldCode: str(b.oldCode), newCode: str(b.newCode), ip: clientIp(await headers()) });
    if (r.ok) return json({ ok: true, masked: r.masked });
    switch (r.error) {
      case "rate_limited":
        return json({ error: r.error, message: (await apiT())("api.tooManyTries", { time: waitText(await apiT(), r.retryAfterSec) }) }, 429);
      case "taken":
        return json({ error: r.error, message: (await apiT())("api.auth.emailTaken") }, 409);
      case "wrong":
        return json({ error: r.error, left: r.left, message: (await apiT())("api.auth.codesWrong", { left: r.left }) }, 401);
      case "invalid":
        return json({ error: r.error, message: (await apiT())("api.auth.codesBoth") }, 401);
      case "locked":
        return json({ error: r.error, message: (await apiT())("api.auth.codesLocked") }, 401);
      case "expired":
        return json({ error: r.error, message: (await apiT())("api.auth.codesExpired") }, 401);
    }
  } catch (e) {
    return serverError(e);
  }
}
