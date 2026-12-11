// А2ж (#1067): POST /api/auth/handoff { ticket } — хост региона принимает вход, начатый на глобальном хосте.
// Билет (AES-GCM, 60 с, lib/auth/handoff.ts) несёт токен новой сессии этого региона; принимается один раз (сессия ещё не
// использовалась) → cookie ks_session. 200 { ok } | 401 { error: expired }. Флаг accounts_v1; выключен — 404. Origin — свой.
import { setSessionCookie } from "@/lib/auth/server";
import { dataRegion } from "@/lib/hosting";
import { body, gate, json, serverError, str } from "../_lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    const token = await g.service.adoptHandoff(str((await body(req)).ticket), dataRegion());
    if (!token) return json({ error: "expired", message: "Ссылка входа устарела. Войдите ещё раз — пришлём новый код." }, 401);
    await setSessionCookie(token);
    return json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
