// В2b (#1485): записавший удаляет свою запись — по ссылке родных и ключу записи (заголовок x-voice-key; ключ выдан только
// его браузеру при записи). Чужая запись или чужой ключ — 404, запись остаётся.
import { requireVoiceLink } from "@/lib/authz/server";
import { isVoiceId } from "@/lib/voices/core";
import { removeOwnVoice } from "@/lib/voices/server";
import { ok } from "../../../../_family/http";
import { voicesError } from "../../../_lib/common";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ token: string; id: string }> };

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const { token, id } = await params;
    const link = await requireVoiceLink(token);
    if (!isVoiceId(id)) return ok({ error: "not_found" }, 404);
    const removed = await removeOwnVoice(link.familyId, id, req.headers.get("x-voice-key"));
    return removed ? ok({ removed: true }) : ok({ error: "not_found" }, 404);
  } catch (e) {
    return voicesError(e);
  }
}
