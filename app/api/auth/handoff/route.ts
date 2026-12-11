// А2ж (#1067): POST /api/auth/handoff { ticket } — хост региона принимает вход, начатый на глобальном хосте.
// Билет (AES-GCM, 60 с, lib/auth/handoff.ts) несёт токен новой сессии этого региона; принимается один раз (сессия ещё не
// использовалась) → cookie ks_session. 200 { ok } | 401 { error: expired }. Флаг accounts_v1; выключен — 404. Origin — свой.
// А2з (#1095 п. 4): мягкая привязка — сеть IP (/24, /48) и user-agent не совпали с теми, кто ввёл код: 409 { error: confirm }
// (не отказ): сессия из билета погашена, человек вводит почту здесь и получает новый код.
import { headers } from "next/headers";
import { clientIp, setSessionCookie } from "@/lib/auth/server";
import { dataRegion } from "@/lib/hosting";
import { body, gate, json, serverError, str } from "../_lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    const h = await headers();
    const r = await g.service.adoptHandoff(str((await body(req)).ticket), dataRegion(), g.service.handoffBinding(clientIp(h), h.get("user-agent")));
    if (!r.ok && r.error === "rebind") {
      return json({ error: "confirm", message: "Для безопасности подтвердите вход ещё раз: введите почту — пришлём новый код." }, 409);
    }
    if (!r.ok) return json({ error: "expired", message: "Ссылка входа устарела. Войдите ещё раз — пришлём новый код." }, 401);
    await setSessionCookie(r.token);
    return json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
