import { z } from "zod";
import { consentV2, giveConsent, recordingAllowed } from "@/lib/consent";
import { AccessError, findStoryteller } from "@/lib/db/access";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";

export const dynamic = "force-dynamic";

const Body = z.object({ storytellerId: z.string().min(1).optional(), agree: z.literal(true) });

// POST /api/consent/agree — #577 (флаг consent_v2): галочка согласия на запасном экране /consent/<токен>
// (семья создана админкой / кабинетом АКНЦ / до флага). Тело: { token, storytellerId?, agree: true }.
// Пишет строку family_consents (method screen, версии документов). Уже есть согласие — ничего не пишем, 200.
// Без флага — 404: прежний путь только голосом (/api/consent).
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw));
    if (!consentV2(view.family)) throw new AccessError("not_found", "Страница не найдена");
    const body = Body.parse(raw ?? {});
    const st = body.storytellerId ? findStoryteller(view, body.storytellerId) : view.storyteller;
    if (!st) throw new AccessError("bad_request", "В книге ещё нет рассказчика");
    if (await recordingAllowed(view, st)) return ok({ storytellerId: st.id, already: true });
    const row = await giveConsent(view.family.id, st.id, "screen");
    return ok({ storytellerId: st.id, consentAt: row.created_at });
  } catch (e) {
    return errorResponse(e);
  }
}
