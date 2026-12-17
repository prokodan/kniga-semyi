import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { z } from "zod";
import { track } from "@/lib/analytics/track";
import { interview, InterviewError } from "@/lib/interview";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { hookSectionClosed } from "@/lib/book/assemble/refresh";
import { releaseAfterInterview } from "@/lib/pipeline/chain";
import { healFamily } from "@/lib/pipeline/heal";
import { ANSWER_WAIT_MAX_MS, waitForTranscript } from "@/lib/voice/answer-wait";
import { prepareInterviewVoice } from "@/lib/voice/prefetch";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.union([
  z.object({ text: z.string().trim().min(1).max(20_000) }),
  // waitMs — поправка 02.12 (флаг question_voice): сколько ручка сама ждёт расшифровку, прежде чем ответить 409
  z.object({ storyId: z.string().min(1), waitMs: z.number().int().min(0).max(ANSWER_WAIT_MAX_MS).optional() }),
]);

// POST /api/sessions/:id/answer — ответ текстом { text } или готовой историей { storyId }
// (берётся stories.transcript после шага transcribe I2; пока не готов — 409 not_ready). С { waitMs } и флагом
// question_voice ручка сама ждёт расшифровку до waitMs (≤ 8 с, проверка каждые 300 мс) и отвечает сразу, как она готова:
// экран не теряет до 2,5 с на опросе. Не дождалась — тот же 409. Без waitMs или без флага — как было.
// Ответ: { type: "followup" | "nextQuestion" | "blockDone" | "finished", … } — см. AnswerResult в lib/interview/engine.ts.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "record").then(() => null, authzError);
    if (denied) return denied;
    const body = Body.parse(raw ?? {});
    const input = "text" in body ? { text: body.text } : { storyId: body.storyId };
    let res: Awaited<ReturnType<typeof interview.submitAnswer>>;
    try {
      res = await interview.submitAnswer(id, input, { token });
    } catch (e) {
      // расшифровки ещё нет: submitAnswer до этой ошибки ничего не пишет — подождать и спросить ещё раз
      const waitMs = "storyId" in body ? (body.waitMs ?? 0) : 0;
      if (!(e instanceof InterviewError) || e.code !== "not_ready" || !("storyId" in body) || !(await waitForTranscript(body.storyId, token, waitMs))) throw e;
      res = await interview.submitAnswer(id, input, { token });
    }
    prepareInterviewVoice(res, token); // #572 (флаг question_voice): синтез вопроса — сразу, до запроса клиента
    releaseAfterInterview(req, res, token); // вопрос закрыт — собрать главу с уточнениями
    healFamily(new URL(req.url).origin, token); // #166: заодно подтолкнуть главы семьи, которые стоят
    // чат T (флаг chapter_fast): раздел закрыт — ушли в другой раздел / стена оплаты (blockDone) или разговор окончен
    if (res.type === "blockDone") hookSectionClosed(new URL(req.url).origin, { sessionId: id, block: res.block });
    if (res.type === "finished" && res.storyId) hookSectionClosed(new URL(req.url).origin, { storyId: res.storyId });
    if ("paywall" in res && res.paywall) track("paywall_shown", { token }); // P1b, bot_v2
    return ok(res);
  } catch (e) {
    return errorResponse(e);
  }
}
