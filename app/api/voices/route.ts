// В2b (#1485, флаг book_editions): «Голоса семьи» на странице книги — список голосов родных и удаление.
// GET — голоса с подписью, статусом и текстом (право read); заодно в after() досчитываются расшифровки, которые не успели
// сразу после записи (функцию убили, ИИ был недоступен). DELETE ?id= — убрать голос из книги (право edit).
// Содержимое (имена, расшифровки) — файлы семьи, шифруются ключом семьи; в ответе — только этой семье по её ссылке.
import { after } from "next/server";
import { makeT } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { awaitsAudiobookConsent, isVoiceId, voiceSignature, voicesLeft, voiceText } from "@/lib/voices/core";
import { flagFor } from "@/lib/source-flag";
import { listVoices, needsProcessing, processVoice, removeVoice, voiceAudioPath, voiceLimit, voiceListenPath } from "@/lib/voices/server";
import { familyToken, ok, requireFamily } from "../_family/http";
import { voicesError, voicesGate } from "./_lib/common";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  try {
    const view = await requireFamily(familyToken(req, null), "read");
    await voicesGate(view.family);
    const t = await getT().then((x) => x.t).catch(() => makeT("ru"));
    const items = await listVoices(view.family.id);
    const max = await voiceLimit(view.family);
    const late = needsProcessing(items.map((i) => i.row));
    if (late.length) {
      const name = view.storyteller?.name ?? "";
      after(async () => {
        for (const r of late) await processVoice(view.family.id, r.id, { storytellerName: name }).catch(() => undefined);
      });
    }
    // П1 (#1591): голос со старым согласием в аудиокнигу не идёт — владельцу метка «ждёт согласия на аудиокнигу»
    const ab = flagFor("audiobook_v1", { familyId: view.family.id, labs: view.family.labs ?? [], source: view.family.source });
    return ok({
      max,
      left: voicesLeft(items.map((i) => i.row), max),
      voices: items.map(({ row, content }) => ({
        id: row.id,
        status: row.status,
        lang: row.lang,
        createdAt: row.created_at,
        signature: content ? voiceSignature(content, (r) => t(`fv.rel.${r}`)) : "",
        text: content ? voiceText(content) : "",
        audioUrl: voiceAudioPath(view.family.id, row.id),
        listenUrl: voiceListenPath(view.family.id, row.id),
        abWaiting: ab && awaitsAudiobookConsent(row.consent_version),
      })),
    });
  } catch (e) {
    return voicesError(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const view = await requireFamily(familyToken(req, null), "edit");
    await voicesGate(view.family);
    const id = new URL(req.url).searchParams.get("id");
    if (!isVoiceId(id)) return ok({ error: "bad_request" }, 400);
    return ok({ removed: await removeVoice(view.family.id, id) });
  } catch (e) {
    return voicesError(e);
  }
}
