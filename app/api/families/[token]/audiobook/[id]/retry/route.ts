// Х1 (#1567, #1568, флаг audiobook_v1): «Повторить» — бесплатный повтор сборки после ошибки (готовые главы и прочитанные
// диктором абзацы не теряются). POST /api/families/:token/audiobook/:id/retry. После возврата денег повтора нет.
// Права — requireFamily(token, "edit"): тот, кто ведёт книгу (рассказчик по гостевой ссылке тоже видит ошибку и может повторить).
import { errorResponse, ok, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { AudiobookError, get, retry } from "@/lib/audiobook";
import { audiobookOn } from "@/lib/payments/audiobook-server";
import { toProgress } from "@/components/audiobook/server";

export const dynamic = "force-dynamic";

const ID = /^[0-9a-z-]{8,64}$/i;

export async function POST(req: Request, ctx: { params: Promise<{ token: string; id: string }> }) {
  const t = await apiT();
  try {
    const { token, id } = await ctx.params;
    const { family } = await requireFamily(token, "edit");
    if (!audiobookOn(family)) return ok({ error: "forbidden", message: t("api.ab.off") }, 403);
    if (!ID.test(id)) throw new AccessError("not_found", t("api.abu.notFound"));
    const row = await get(family.id, id, { region: family.data_region ?? null });
    if (!row) throw new AccessError("not_found", t("api.abu.notFound"));
    // повторное нажатие после успеха — не ошибка
    if (row.status !== "failed") return ok({ audiobook: toProgress(row) });
    const next = await retry(family.id, id, { region: family.data_region ?? null, origin: new URL(req.url).origin });
    return ok({ audiobook: toProgress(next) });
  } catch (e) {
    if (e instanceof AudiobookError)
      return errorResponse(e.code === "not_found" ? new AccessError("not_found", t("api.abu.notFound")) : new AccessError("bad_request", t("api.abu.status")));
    return errorResponse(e);
  }
}
