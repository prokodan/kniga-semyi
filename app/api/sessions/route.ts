import { errorResponse as authzError } from "@/app/api/_family/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { z } from "zod";
import { track } from "@/lib/analytics/track";
import { interview } from "@/lib/interview";
import type { StartTarget } from "@/lib/interview/engine";
import { errorResponse, familyToken, ok, readJson } from "@/lib/interview/http";
import { prepareInterviewVoice } from "@/lib/voice/prefetch";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

const Body = z.object({
  familyId: z.string().min(1),
  storytellerId: z.string().min(1),
  mode: z.enum(["family", "kiosk"]).default("family"),
  volunteerId: z.string().min(1).nullish(),
  // #894 (флаг record_loop): начать с выбранной главы / пропущенного вопроса; без флага движок поле не читает
  target: z
    .object({ block: z.string().max(40).optional(), questionId: z.string().max(60).optional(), skipped: z.boolean().optional() })
    .nullish(),
});

// POST /api/sessions — начать интервью. Тело: { familyId, storytellerId, mode?, volunteerId?, token? }
// (токен ссылки семьи — заголовок x-family-token или поле token). Ответ 201: { sessionId, question, greeting, progress }.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const token = familyToken(req, raw);
    if (!token) return ok({ error: "forbidden", message: (await apiT())("api.familyLink") }, 403);
    // #1016 п. 6: право по ссылке — lib/authz (доменный слой проверяет ссылку ещё раз, как раньше)
    const denied = await requireFamilyLink(token, "record").then(() => null, authzError);
    if (denied) return denied;
    const body = Body.parse(raw ?? {});
    const { target, ...rest } = body;
    const res = await interview.startSession({ ...rest, volunteerId: body.volunteerId ?? null, token, ...(target ? { target: target as StartTarget } : {}) });
    prepareInterviewVoice(res, token); // #572 (флаг question_voice): синтез вопроса — сразу, до запроса клиента
    if ("paywall" in res && res.paywall) track("paywall_shown", { token }); // P1b, bot_v2
    return ok(res, 201);
  } catch (e) {
    return errorResponse(e);
  }
}
