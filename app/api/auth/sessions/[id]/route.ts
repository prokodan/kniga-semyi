// S1в (#978): DELETE /api/auth/sessions/<id> — «Выйти на этом устройстве» из списка «Мои сессии»: отозвать одну сессию СВОЕГО
// аккаунта. Чужую (другого аккаунта) не тронет — 404, как и несуществующую. Если это текущая сессия — cookie стирается.
// 204. Флаг accounts_v1; выключен — 404; нужен вход (401) и Origin этого же хоста.
import { clearSessionCookie } from "@/lib/auth/server";
import { json, serverError, signedIn } from "../../_lib/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await signedIn(req);
  if ("response" in s) return s.response;
  try {
    const { id } = await ctx.params;
    if (!UUID.test(id)) return json({ error: "not_found", message: (await apiT())("api.auth.noSession") }, 404);
    const r = await s.me.service.revokeSession(s.me, id);
    if (!r.ok) return json({ error: "not_found", message: (await apiT())("api.auth.noSessionHere") }, 404);
    if (r.wasCurrent) await clearSessionCookie();
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  } catch (e) {
    return serverError(e);
  }
}
