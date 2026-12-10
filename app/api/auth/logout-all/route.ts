// S1в (#978): POST /api/auth/logout-all — «Выйти везде»: отозвать все сессии аккаунта, включая эту, и стереть cookie. 204.
// Флаг accounts_v1; выключен — 404; нужен вход (401) и Origin этого же хоста.
import { clearSessionCookie } from "@/lib/auth/server";
import { serverError, signedIn } from "../_lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const s = await signedIn(req);
  if ("response" in s) return s.response;
  try {
    await s.me.service.logoutEverywhere(s.me);
    await clearSessionCookie();
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  } catch (e) {
    return serverError(e);
  }
}
