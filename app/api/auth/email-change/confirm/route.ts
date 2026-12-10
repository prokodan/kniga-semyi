// S1в (#978): POST /api/auth/email-change/confirm { oldCode, newCode } — смена почты, шаг 2: оба кода сразу.
// 200 { ok, masked } — почта аккаунта новая, остальные сессии отозваны, прежнему адресу ушло уведомление;
// 401 { error: wrong | expired | locked | invalid, left? }; 409 taken (адрес уже у другого аккаунта); 429 при лимите IP.
// Флаг accounts_v1; выключен — 404; нужен вход (401) и Origin этого же хоста; подтвердить может только тот браузер, что просил.
import { headers } from "next/headers";
import { clientIp } from "@/lib/auth/server";
import { body, json, minutes, serverError, signedIn, str } from "../../_lib/http";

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
        return json({ error: r.error, message: `Слишком много попыток. Попробуйте через ${minutes(r.retryAfterSec)}.` }, 429);
      case "taken":
        return json({ error: r.error, message: "Этот адрес уже используется в другом аккаунте. Выберите другой — коды сгорели, запросите новые." }, 409);
      case "wrong":
        return json({ error: r.error, left: r.left, message: `Коды не подошли. Осталось попыток: ${r.left}.` }, 401);
      case "invalid":
        return json({ error: r.error, message: "Введите оба кода — по шесть цифр из писем." }, 401);
      case "locked":
        return json({ error: r.error, message: "Попытки закончились. Запросите новые коды." }, 401);
      case "expired":
        return json({ error: r.error, message: "Коды устарели. Запросите новые." }, 401);
    }
  } catch (e) {
    return serverError(e);
  }
}
