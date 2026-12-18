// А3 (флаг audiobook_v1, #1552): «Прослушать имена» на экране подтверждения — диктор дорожки A читает имена и места
// словаря семьи (порт А2). GET /api/families/:token/audiobook/:id/names →
//   { state: "ready", url } | { state: "empty" } | { state: "busy", retryInSec } | { state: "soon" } (порт ещё не подключён / ошибка)
// Права — requireFamily(token, "read"); строка — дорожка A этой семьи. Имена наружу не отдаём (только звук по ссылке на час).
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { get } from "@/lib/audiobook";
import { flagFor } from "@/lib/source-flag";
import { namesPreview } from "./preview";

export const dynamic = "force-dynamic";

const ID = /^[0-9a-z-]{8,64}$/i;

export async function GET(_req: Request, ctx: { params: Promise<{ token: string; id: string }> }) {
  const t = await apiT();
  try {
    const { token, id } = await ctx.params;
    const { family } = await requireFamily(token, "read");
    if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) throw new AccessError("not_found", t("api.abu.notFound"));
    if (!ID.test(id)) throw new AccessError("not_found", t("api.abu.notFound"));
    const row = await get(family.id, id);
    if (!row || row.track !== "A") throw new AccessError("not_found", t("api.abu.notFound"));
    const p = await namesPreview(family.id, id);
    if (p.state === "ready") return ok({ state: "ready", url: p.url });
    if (p.state === "busy") return ok({ state: "busy", retryInSec: p.retryInSec });
    if (p.state === "empty") return ok({ state: "empty" });
    return ok({ state: "soon" });
  } catch (e) {
    return errorResponse(e);
  }
}
