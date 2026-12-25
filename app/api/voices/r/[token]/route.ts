// В2b (#1485, флаг book_editions): ручка родного по ссылке «Расскажите о…» (/voices/<токен>). Права — только voice_add
// (requireVoiceLink): ни книги, ни историй семьи отсюда не видно. GET — кому рассказываем (имя рассказчика) и сколько мест
// в главе; POST (multipart) — согласие записывающего (галочка, имя, кто он рассказчику) + голос 5 с – 2 мин. Без согласия запись
// не принимается (parseConsent). key — ключ дубля с телефона: повтор отправки не создаёт второй голос (#816). Ответ — id и ключ удаления (только этому браузеру). Расшифровка — сразу в after().
import { after } from "next/server";
import { AccessError } from "@/lib/db/access";
import { requireVoiceLink } from "@/lib/authz/server";
import { audioMime, parseConsent, VOICE_MAX_BYTES } from "@/lib/voices/core";
import { familyForVoices, processVoice, saveVoice, voiceLimit, voicesLeftFor, VoicesError } from "@/lib/voices/server";
import { apiT } from "@/app/api/_lib/t";
import { ok } from "../../../_family/http";
import { voicesError, voicesGate } from "../../_lib/common";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Ctx = { params: Promise<{ token: string }> };

async function family(token: string) {
  const link = await requireVoiceLink(token);
  const view = await familyForVoices(link.familyId);
  if (!view) throw new AccessError("forbidden", (await apiT())("fv.err.gone"));
  await voicesGate(view.family);
  return { link, view };
}

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { view } = await family((await params).token);
    const max = await voiceLimit(view.family);
    return ok({ storyteller: view.storyteller?.name ?? "", max, left: await voicesLeftFor(view.family) });
  } catch (e) {
    return voicesError(e);
  }
}

export async function POST(req: Request, { params }: Ctx) {
  try {
    const { link, view } = await family((await params).token);
    if (Number(req.headers.get("content-length") ?? 0) > VOICE_MAX_BYTES + 64_000) throw new VoicesError("bad_audio");
    const form = await req.formData().catch(() => null);
    if (!form) return ok({ error: "bad_request" }, 400);
    const consent = parseConsent({ agree: form.get("agree"), name: form.get("name"), relation: form.get("relation"), relationText: form.get("relationText") });
    if (!consent.ok) return ok({ error: consent.error, message: (await apiT())(`fv.err.${consent.error}`) }, 400);
    const file = form.get("audio");
    if (!(file instanceof Blob) || file.size > VOICE_MAX_BYTES) throw new VoicesError("bad_audio");
    const mime = audioMime(file.type);
    if (!mime) throw new VoicesError("bad_audio");
    const hint = typeof form.get("lang") === "string" ? String(form.get("lang")).slice(0, 8) : null;
    const saved = await saveVoice({
      familyId: view.family.id,
      linkId: link.linkId,
      limit: await voiceLimit(view.family),
      consent: consent.consent,
      audio: new Uint8Array(await file.arrayBuffer()),
      mime,
      durationSec: Number(form.get("durationSec")),
      hint,
      key: typeof form.get("key") === "string" ? String(form.get("key")) : null,
    });
    const name = view.storyteller?.name ?? "";
    after(() => processVoice(view.family.id, saved.id, { storytellerName: name }).then(() => undefined).catch(() => undefined));
    return ok({ id: saved.id, ownerKey: saved.ownerKey, left: await voicesLeftFor(view.family) }, 201);
  } catch (e) {
    return voicesError(e);
  }
}
