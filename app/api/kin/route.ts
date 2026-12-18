// В2a (#1487, флаг book_editions): родные присылают вопрос рассказчику по своей ссылке «Задайте вопрос».
// POST /api/kin { token, text, name, age?, storytellerId?, lang? } → { ok, hard } | ошибка с текстом на языке интерфейса.
// Ссылка родных даёт ровно одно право — kin_ask (lib/authz): ни книги, ни историй, ни имён кроме рассказчиков.
import { errorResponse, ok, readJson } from "@/app/api/_family/http";
import { apiT } from "@/app/api/_lib/t";
import { requireKinLink } from "@/lib/authz/server";
import { kinOn, kinTarget, submitKinQuestion } from "@/lib/db/kin";
import type { Key } from "@/lib/i18n/translate";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    const token = req.headers.get("x-kin-token") ?? (typeof body?.token === "string" ? body.token : undefined);
    const { familyId } = await requireKinLink(token);
    const t = await apiT();
    const target = await kinTarget(familyId);
    if (!target || !(await kinOn(target.family))) return ok({ error: "not_found", message: t("kin.off") }, 404);
    const res = await submitKinQuestion(familyId, body ?? {}, target.storytellers.map((s) => s.id));
    if (!res.ok) return ok({ error: res.error, message: t(`kin.err.${res.error}` as Key) }, res.error === "limit" ? 409 : 400);
    return ok({ ok: true, hard: res.verdict !== "ok" });
  } catch (e) {
    return errorResponse(e);
  }
}
