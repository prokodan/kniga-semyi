import { after } from "next/server";
import { z } from "zod";
import { recordingAllowed } from "@/lib/consent";
import { AccessError, findStoryteller, isOwnAudioPath } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { transcribePartEarly } from "@/lib/pipeline";
import { AudioPartSchema, MAX_PARTS } from "@/lib/pipeline/parts";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = AudioPartSchema.extend({
  storytellerId: z.string().min(1),
  /** Номер части с нуля — только для лога */
  index: z.number().int().min(0).max(MAX_PARTS - 1),
});

// POST /api/stories/parts — #677 D (флаг long_record): кусок длинной записи (5 минут) уже в Storage, рассказ ещё идёт.
// Тело: { token, storytellerId, path, durationSec, index }. Ответ 202: { accepted: true }.
// Сервер сразу расшифровывает кусок в after() — ответ модели ложится в ai_cache; когда придёт POST /api/stories с
// parts, шаг transcribe возьмёт ранние куски из кэша и будет ждать только последний. Истории здесь ещё нет:
// «Записать заново» оставит в Storage только файл без строки.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw));
    const body = Body.parse(raw ?? {});
    if (!flag("long_record", { familyId: view.family.id, labs: view.family.labs ?? null })) {
      throw new AccessError("bad_request", "Длинная запись этой семье не включена");
    }
    const st = findStoryteller(view, body.storytellerId);
    if (!(await recordingAllowed(view, st))) throw new AccessError("consent_required", "Сначала нужно согласие рассказчика на запись");
    if (!isOwnAudioPath(body.path, view.family.id, st.id, "story")) throw new AccessError("bad_request", "Неверный путь записи");
    const part = { path: body.path, durationSec: body.durationSec };
    after(() => transcribePartEarly(part, { familyId: view.family.id, storytellerId: st.id }).then(() => undefined));
    return ok({ accepted: true }, 202);
  } catch (e) {
    return errorResponse(e);
  }
}
