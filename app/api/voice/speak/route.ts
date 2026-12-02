import { after } from "next/server";
import { z } from "zod";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { voiceFamily, voiceOn } from "@/lib/voice/family";
import { planSpeech } from "@/lib/voice/synth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({ text: z.string().trim().min(1).max(1500) });

// POST /api/voice/speak — #572 (флаг question_voice). Тело { text } — что озвучивает экран интервью; токен семьи —
// заголовок x-family-token. Ответ: { urls: [...] } — подписанные ссылки на аудио по порядку (куски библиотеки + живой
// синтез), или { urls: null } — не успели за ~1,2 с / флаг выключен / ошибка: клиент играет голос браузера.
// Синтез, начатый этим запросом, доживает в after() — следующий запрос той же фразы (повтор, «▶ Прослушать») найдёт её готовой.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const family = await voiceFamily(familyToken(req, raw));
    if (!voiceOn(family)) return ok({ urls: null, reason: "off" });
    const { text } = Body.parse(raw ?? {});
    const plan = await planSpeech(text, { familyId: family.id });
    if (plan.background.length) after(() => Promise.allSettled(plan.background));
    return ok({ urls: plan.urls, parts: plan.parts.map((p) => ({ kind: p.kind, ready: p.ready })) });
  } catch (e) {
    console.warn("[voice] speak:", e instanceof Error ? e.message : e);
    return ok({ urls: null, reason: "error" });
  }
}
