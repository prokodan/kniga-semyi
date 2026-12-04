import { flag } from "@/lib/flags";
import { familyToken, ok } from "@/lib/interview/http";
import { voiceFamily, voiceOn } from "@/lib/voice/family";
import { upcomingLinks } from "@/lib/voice/upcoming";

export const dynamic = "force-dynamic";

// GET /api/voice/upcoming?session=<id> — #572 предзагрузка (флаг question_voice). Токен семьи — x-family-token.
// Ответ { items: [{ text, url }] } — готовые куски студийной библиотеки, которые, скорее всего, прозвучат следующими:
// клиент скачивает их, пока рассказчик отвечает, и играет без сети. Без session — приветствие и частые мостики.
export async function GET(req: Request) {
  try {
    const family = await voiceFamily(familyToken(req, null));
    if (!voiceOn(family)) return ok({ items: [] });
    const session = new URL(req.url).searchParams.get("session");
    const id = session && /^[0-9a-f-]{36}$/i.test(session) ? session : null;
    // U2 (флаг voice_sync): ещё фразы-ожидания одной очереди звука (роль "wait"); без флага — ответ прежний
    const sync = flag("voice_sync", { familyId: family.id, labs: family.labs });
    return ok({ items: await upcomingLinks(family.id, id, sync ? { sync } : {}) });
  } catch (e) {
    console.warn("[voice] upcoming:", e instanceof Error ? e.message : e);
    return ok({ items: [] });
  }
}
