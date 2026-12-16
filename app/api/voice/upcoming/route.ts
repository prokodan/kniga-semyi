import { familyToken, ok } from "@/lib/interview/http";
import { requireFamilyLink } from "@/lib/authz/server";
import { voiceOn, type VoiceFamily } from "@/lib/voice/family";
import { upcomingVoice } from "@/lib/voice/upcoming";

export const dynamic = "force-dynamic";

// GET /api/voice/upcoming?session=<id> — #572 предзагрузка. Токен семьи — x-family-token.
// Ответ { items: [{ text, url }] } — готовые куски студийной библиотеки, которые, скорее всего, прозвучат следующими:
// клиент скачивает их, пока рассказчик отвечает, и играет без сети. Без session — приветствие и частые мостики.
export async function GET(req: Request) {
  try {
    // #1016 п. 6: семья и право read по ссылке — lib/authz; нет права / ссылки — голос браузера, как раньше
    const family = await requireFamilyLink(familyToken(req, null), "read").then((r): VoiceFamily => ({ id: r.familyId, labs: null }), () => null);
    if (!voiceOn(family)) return ok({ items: [] });
    const session = new URL(req.url).searchParams.get("session");
    const id = session && /^[0-9a-f-]{36}$/i.test(session) ? session : null;
    // U2: ещё фразы-ожидания одной очереди звука (роль "wait")
    // #1277 (Л2a): язык фраз сессии ≠ ru — пулы на нём и поле lang (клиент меняет пулы при смене языка); ru — ответ прежний
    const { items, lang } = await upcomingVoice(family.id, id, { sync: true });
    return ok(lang === "ru" ? { items } : { items, lang });
  } catch (e) {
    console.warn("[voice] upcoming:", e instanceof Error ? e.message : e);
    return ok({ items: [] });
  }
}
