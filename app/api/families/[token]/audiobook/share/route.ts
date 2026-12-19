// Х1 (#1570, флаг audiobook_v1): «Отозвать ссылку» на аудиокнигу для родных. POST /api/families/:token/audiobook/share
// Номер ссылки семьи +1: прежние ссылки и QR прежнего PDF перестают открываться; PDF уже собирали — пересборка с новым QR.
// Права — requireFamily(token, "pay"): как новая ссылка семьи и оплата — у того, кто ведёт книгу (docs/AUTHZ.md §3).
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AudiobookError, revokeShare } from "@/lib/audiobook";
import { audiobookOn } from "@/lib/payments/audiobook-server";
import { AccessError } from "@/lib/db/access";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ token: string }> }) {
  const t = await apiT();
  try {
    const { token } = await ctx.params;
    const { family } = await requireFamily(token, "pay");
    if (!audiobookOn(family)) return ok({ error: "forbidden", message: t("api.ab.off") }, 403);
    await revokeShare(family.id, { origin: new URL(req.url).origin });
    return ok({ revoked: true });
  } catch (e) {
    if (e instanceof AudiobookError) return errorResponse(new AccessError("bad_request", t("api.abu.status")));
    return errorResponse(e);
  }
}
