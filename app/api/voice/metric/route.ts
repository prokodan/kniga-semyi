import { z } from "zod";
import { ok, readJson } from "@/lib/interview/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { voiceOn, type VoiceFamily } from "@/lib/voice/family";
import { getVoiceStore } from "@/lib/voice/store";

export const dynamic = "force-dynamic";

/** Этап хода — мс от нажатия «Отправить» */
const Ms = z.number().int().min(0).max(600_000).optional();

const Body = z.object({
  token: z.string().min(16).max(200),
  outcome: z.enum(["synth", "browser"]),
  kind: z.enum(["library", "live", "mixed"]),
  waitMs: z.number().int().min(0).max(600_000).nullable().optional(),
  reason: z.enum(["timeout", "failed", "network", "error"]).nullable().optional(),
  /** #593: прозвучала фраза-ожидание; мс до звука самого вопроса */
  filler: z.boolean().optional(),
  totalMs: z.number().int().min(0).max(600_000).nullable().optional(),
  /** #593: живой мостик модели не успел за 8 с — прозвучал нейтральный из библиотеки */
  bridgeNeutral: z.boolean().optional(),
  /** Поправка 02.12: этапы от нажатия «Отправить» — загрузка готова, текст пришёл, отклик, фраза-ожидание, мостик, вопрос */
  stages: z
    .object({
      upload: Ms,
      text: Ms,
      ack: Ms,
      filler: Ms,
      bridge: Ms,
      question: Ms,
      // U2 (флаг voice_sync): «Отправить» → первый звук вопроса; текст → звук мостика; страховка (0 / 1); фраз-ожиданий
      voice: Ms,
      textBridge: Ms,
      fallback: Ms,
      fillers: Ms,
    })
    .optional(),
});

// POST /api/voice/metric — #572 замер: как прозвучал вопрос — синтезом или голосом браузера (цель ≥ 95 % синтезом).
// Шлёт клиент (navigator.sendBeacon — без заголовков, поэтому токен семьи в теле). Ответ всегда 200: замер не мешает интервью.
export async function POST(req: Request) {
  try {
    const b = Body.parse(await readJson(req));
    // #1016 п. 6: семья и право read по ссылке — lib/authz; нет права / ссылки — голос браузера, как раньше
    const family = await requireFamilyLink(b.token, "read").then((r): VoiceFamily => ({ id: r.familyId, labs: null }), () => null);
    if (!voiceOn(family)) return ok({ ok: false });
    await getVoiceStore().addEvent({
      family_id: family.id,
      outcome: b.outcome,
      kind: b.kind,
      wait_ms: b.waitMs ?? null,
      reason: b.reason ?? null,
      filler: b.filler ?? false,
      total_ms: b.totalMs ?? null,
      bridge_neutral: b.bridgeNeutral ?? false,
      stages: b.stages && Object.keys(b.stages).length ? b.stages : null,
    });
    return ok({ ok: true });
  } catch (e) {
    console.warn("[voice] metric:", e instanceof Error ? e.message : e);
    return ok({ ok: false });
  }
}
