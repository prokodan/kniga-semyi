import { errorResponse } from "@/app/api/_family/http";
import { requireFamilyLink, requireMemberAction } from "@/lib/authz/server";
import { deviceLabel, parseFeedback } from "@/lib/community/feedback";
import { communityOn, submitFeedback } from "@/lib/community/server";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

// Л3 (#1185, флаг accounts_v1): POST /api/feedback — «Сообщить о проблеме» со страниц книги, записи и кабинета книги.
// Тело: { page: book | record | cabinet, kind: record | open | pay | other, message?, familyId? }; книга — по ссылке семьи
// (x-family-token, право read) или, в кабинете книги, по участию аккаунта (familyId + сессия). Пишет строку feedback и
// обезличенную строку в бот (8 знаков id книги, страница, вид, устройство — без текста семьи). Флаг выключен — 404.
// Ответ 201: { ok: true, saved, bot, event }.
export async function POST(req: Request) {
  try {
    if (!communityOn()) return ok({ error: "not_found" }, 404);
    const body = await readJson(req);
    const input = parseFeedback(body);
    if (!input) return ok({ error: "bad_request", message: (await apiT())("api.feedback.empty") }, 400);
    const token = familyToken(req, body);
    let familyId: string;
    if (token) {
      familyId = (await requireFamilyLink(token, "read")).familyId;
    } else {
      const id = typeof body?.familyId === "string" ? body.familyId : "";
      if (!/^[0-9a-f-]{36}$/i.test(id)) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
      await requireMemberAction(id, "read");
      familyId = id;
    }
    const r = await submitFeedback(familyId, input, deviceLabel(req.headers.get("user-agent")));
    return ok({ ok: true, saved: r.saved, bot: r.bot, event: r.event }, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
