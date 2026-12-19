// А3 (флаг audiobook_v1, #1552): «Прослушать имена» на экране подтверждения — диктор дорожки A читает имена и места
// словаря семьи (порт А2, lib/audiobook/names; #1560). GET /api/families/:token/audiobook/:id/names →
//   { state: "ready", url } | { state: "empty" } | { state: "busy", retryInSec } | { state: "error" }
// Права — requireFamily(token, "pay") (Х1 #1570: синтез стоит денег — как подтверждение); строка — дорожка A этой семьи. Имена наружу не отдаём (только звук по ссылке на час).
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { get } from "@/lib/audiobook";
import { flagFor } from "@/lib/source-flag";
import { namesPreview } from "@/lib/audiobook/names";
import { namesReply } from "./reply";

export const dynamic = "force-dynamic";
// синтез списка имён в запросе — до 45 с (порт А2)
export const maxDuration = 60;

const ID = /^[0-9a-z-]{8,64}$/i;

export async function GET(_req: Request, ctx: { params: Promise<{ token: string; id: string }> }) {
  const t = await apiT();
  try {
    const { token, id } = await ctx.params;
    const { family } = await requireFamily(token, "pay");
    if (!flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source })) throw new AccessError("not_found", t("api.abu.notFound"));
    if (!ID.test(id)) throw new AccessError("not_found", t("api.abu.notFound"));
    const region = family.data_region ?? null;
    const row = await get(family.id, id, { region });
    if (!row || row.track !== "A") throw new AccessError("not_found", t("api.abu.notFound"));
    return ok(namesReply(await namesPreview(family.id, id, { region })));
  } catch (e) {
    return errorResponse(e);
  }
}
