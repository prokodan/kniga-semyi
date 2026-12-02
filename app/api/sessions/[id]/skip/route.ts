import { z } from "zod";
import { interview } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { releaseAfterInterview } from "@/lib/pipeline/chain";
import { healFamily } from "@/lib/pipeline/heal";
import { prepareInterviewVoice } from "@/lib/voice/prefetch";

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
    if (!token) return ok({ error: "forbidden", message: "Нужна ссылка семьи" }, 403);
    const { action, storyId } = Body.parse(raw ?? {});
    const res = await interview.skip(id, action, { token, storyId });
    prepareInterviewVoice(res, token); // #572 (флаг question_voice): синтез вопроса — сразу, до запроса клиента
    releaseAfterInterview(req, res, token); // вопрос закрыт — собрать главу с тем, что есть
    healFamily(new URL(req.url).origin, token); // #166: заодно подтолкнуть главы семьи, которые стоят
    return ok(res);
  } catch (e) {
    return errorResponse(e);
  }
}
