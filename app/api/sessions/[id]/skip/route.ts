import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { z } from "zod";
import { track } from "@/lib/analytics/track";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { hookSectionClosed } from "@/lib/book/assemble/refresh";
import { releaseAfterInterview } from "@/lib/pipeline/chain";
import { healFamily } from "@/lib/pipeline/heal";
import { prepareInterviewVoice } from "@/lib/voice/prefetch";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

const Body = z.object({ action: z.enum(["skip", "later"]).default("skip"), storyId: z.string().uuid().optional() });

// POST /api/sessions/:id/skip — { action: "skip" } пропустить вопрос / { action: "later" } вернуться позже.
// { action: "skip", storyId } — #107: ответ записан, но ещё расшифровывается: засчитать как ответ, идти дальше.
// Без уточнений. Ответ — как у /answer: nextQuestion | blockDone | finished.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "record").then(() => null, authzError);
    if (denied) return denied;
    const { action, storyId } = Body.parse(raw ?? {});
    const res = await interview.skip(id, action, { token, storyId });
    prepareInterviewVoice(res, token); // #572 (флаг question_voice): синтез вопроса — сразу, до запроса клиента
    releaseAfterInterview(req, res, token); // вопрос закрыт — собрать главу с тем, что есть
    healFamily(new URL(req.url).origin, token); // #166: заодно подтолкнуть главы семьи, которые стоят
    // чат T (флаг chapter_fast): пропустили последний вопрос раздела — раздел закрыт (как у /answer)
    if (res.type === "blockDone") hookSectionClosed(new URL(req.url).origin, { sessionId: id, block: res.block });
    if (res.type === "finished" && res.storyId) hookSectionClosed(new URL(req.url).origin, { storyId: res.storyId });
    if ("paywall" in res && res.paywall) track("paywall_shown", { token }); // P1b, bot_v2
    return ok(res);
  } catch (e) {
    return errorResponse(e);
  }
}
