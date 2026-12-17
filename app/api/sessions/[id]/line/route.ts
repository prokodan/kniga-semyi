import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { z } from "zod";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { LINE_LANGS } from "@/lib/interview/question-line";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const Body = z.object({ langs: z.array(z.enum(LINE_LANGS)).min(1).max(LINE_LANGS.length) });

// POST /api/sessions/:id/line — #553 (флаг book_assembler): перевод вопроса, который сейчас на экране, на языки семьи.
// Тело: { langs: ["ko"] | ["kk"] | ["ko", "kk"], token? }. Текст вопроса берётся из состояния сессии, а не из запроса.
// Экран зовёт ручку после показа вопроса, если тот звучит формулировкой (question.formulated), и до ответа показывает
// перевод вопроса банка со знаком «≈». Ответ: { questionId, text, lines: { ko?, kk? } } — пустые lines: переводить нечего,
// ИИ недоступен или перевод не прошёл проверку (на экране остаётся «≈»).
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "read").then(() => null, authzError);
    if (denied) return denied;
    const { langs } = Body.parse(raw ?? {});
    return ok(await interview.questionLine(id, { token, langs }));
  } catch (e) {
    return errorResponse(e);
  }
}
