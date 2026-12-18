// А3 (флаг audiobook_v1, #1552): «Всё верно — начать озвучку» — подтверждение дорожки A «Книга вслух» перед синтезом.
// POST /api/families/:token/audiobook/:id/confirm { checks: ["chapters", "people", "places", "dates"] }
// Без подтверждения синтез A не стартует: строка ждёт в awaiting_confirm, порт А1 переводит её в очередь только здесь.
// Права — requireFamily(token, "pay"): подтверждает тот, кто платит (переозвучка платная). Все четыре пункта — обязательны.
import { z } from "zod";
import { errorResponse, ok, readJson, requireFamily } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { AccessError } from "@/lib/db/access";
import { AudiobookError, confirm, get } from "@/lib/audiobook";
import { audiobookOn } from "@/lib/payments/audiobook-server";
import { toProgress } from "@/components/audiobook/server";

export const dynamic = "force-dynamic";

const CHECKS = ["chapters", "people", "places", "dates"] as const;
const Body = z.object({ checks: z.array(z.enum(CHECKS)).max(CHECKS.length) });
const ID = /^[0-9a-z-]{8,64}$/i;

export async function POST(req: Request, ctx: { params: Promise<{ token: string; id: string }> }) {
  const t = await apiT();
  try {
    const { token, id } = await ctx.params;
    const { family } = await requireFamily(token, "pay");
    if (!audiobookOn(family)) return ok({ error: "forbidden", message: t("api.ab.off") }, 403);
    if (!ID.test(id)) throw new AccessError("not_found", t("api.abu.notFound"));
    const { checks } = Body.parse(await readJson(req));
    if (!CHECKS.every((c) => checks.includes(c))) throw new AccessError("bad_request", t("api.abu.checks"));
    const row = await get(family.id, id);
    if (!row || row.track !== "A") throw new AccessError("not_found", t("api.abu.notFound"));
    if (row.status !== "awaiting_confirm") {
      // повторное нажатие после успеха — не ошибка (сборка могла уже закончиться: готово или ошибка)
      if (row.status !== "awaiting_payment") return ok({ audiobook: toProgress(row) });
      throw new AccessError("bad_request", t("api.abu.status"));
    }
    const next = await confirm(family.id, id, { origin: new URL(req.url).origin });
    return ok({ audiobook: toProgress(next) });
  } catch (e) {
    if (e instanceof AudiobookError)
      return errorResponse(e.code === "not_found" ? new AccessError("not_found", t("api.abu.notFound")) : new AccessError("bad_request", t("api.abu.status")));
    return errorResponse(e);
  }
}
