// S1б: POST /api/auth/logout — отозвать сессию этого браузера и стереть cookie. 204. Флаг accounts_v1; выключен — 404.
import { clearSessionCookie, sessionToken } from "@/lib/auth/server";
import { gate, serverError } from "../_lib/http";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const g = gate(req);
  if ("response" in g) return g.response;
  try {
    await g.service.logout(await sessionToken());
    await clearSessionCookie();
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  } catch (e) {
    return serverError(e);
  }
}
