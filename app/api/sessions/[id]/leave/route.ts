import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { hookSectionClosed } from "@/lib/book/assemble/refresh";
import { continueInBackground } from "@/lib/pipeline/chain";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

// POST /api/sessions/:id/leave — #321: семья закрыла страницу записи (или ушла в другое приложение) на уточнении.
// Телефон шлёт navigator.sendBeacon с телом { token } (text/plain — без заголовков). Глава больше не ждёт
// FOLLOWUP_IDLE_MS (5 мин): отметка уточнения «давняя» → толкаем /process основной истории, она собирается сразу.
// Вернулись и ответили — свежая глава пересоберётся с ответом, как раньше. Ответ телефону не нужен (beacon).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "record").then(() => null, authzError);
    if (denied) return denied;
    const { storyId } = await interview.leave(id, { token });
    if (storyId) continueInBackground(req, storyId, token);
    // чат T (флаг chapter_fast): семья ушла со страницы записи — разговор на сегодня окончен, раздел рассказа «закрыт»
    if (storyId) hookSectionClosed(new URL(req.url).origin, { storyId });
    return ok({ storyId });
  } catch (e) {
    return errorResponse(e);
  }
}
