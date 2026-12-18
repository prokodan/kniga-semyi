import { after } from "next/server";
import { z } from "zod";
import { familyToken, ok, readJson } from "@/lib/interview/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { voiceOn, type VoiceFamily } from "@/lib/voice/family";
import { MAX_SERVER_WAIT_MS, planSpeech, SERVER_WAIT_MS } from "@/lib/voice/synth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({
  text: z.string().trim().min(1).max(1500),
  /** Сколько сервер ждёт живой синтез в этом запросе (клиент ждёт до 4 с, повторяя запрос) */
  waitMs: z.number().int().min(0).max(MAX_SERVER_WAIT_MS).optional(),
  /** Л4c (#1352): язык вопросов рассказчика (ko / en / uk) — живой синтез текста как есть, без русских правил произношения */
  lang: z.enum(["ru", "ko", "en", "uk", "tr"]).optional(), // ТР4: tr — голосом, как en / uk
});

// POST /api/voice/speak — #572 (флаг question_voice). Тело { text, waitMs?, lang? } — что озвучивает экран интервью; токен
// семьи — заголовок x-family-token. Ответ: { urls, parts: [{ kind, text, url, failed? }] } — куски по порядку: library —
// постоянная ссылка на MP3 библиотеки (её клиент мог уже предзагрузить), live — ссылка или null (синтез ещё идёт).
// { urls: null, reason } — флаг выключен / ошибка: клиент играет голос браузера.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    // #1016 п. 6: семья и право read по ссылке — lib/authz; нет права / ссылки — голос браузера, как раньше
    const family = await requireFamilyLink(familyToken(req, raw), "read").then((r): VoiceFamily => ({ id: r.familyId, labs: null }), () => null);
    if (!voiceOn(family)) return ok({ urls: null, parts: [], reason: "off" });
    const { text, waitMs, lang } = Body.parse(raw ?? {});
    const plan = await planSpeech(text, { familyId: family.id, waitMs: waitMs ?? SERVER_WAIT_MS, ...(lang && lang !== "ru" ? { lang } : {}) });
    if (plan.background.length) after(() => Promise.allSettled(plan.background));
    return ok({ urls: plan.urls, parts: plan.parts });
  } catch (e) {
    console.warn("[voice] speak:", e instanceof Error ? e.message : e);
    return ok({ urls: null, parts: [], reason: "error" });
  }
}
