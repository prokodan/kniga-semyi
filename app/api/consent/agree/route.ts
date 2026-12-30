import { z } from "zod";
import { crossBorderAsk, giveConsent, giveCrossBorder, recordingAllowed } from "@/lib/consent";
import { AccessError, findStoryteller } from "@/lib/db/access";
import { errorResponse, familyToken, ok, readJson, requireFamily } from "../../_family/http";
import { apiT } from "@/app/api/_lib/t";

export const dynamic = "force-dynamic";

const Body = z.object({ storytellerId: z.string().min(1).optional(), agree: z.literal(true), abroad: z.literal(true).optional() });

// POST /api/consent/agree — #577: галочка согласия на запасном экране /consent/<токен>
// (семья создана админкой / кабинетом АКНЦ / до 07.12). Тело: { token, storytellerId?, agree: true }.
// #1715 (флаг consent_v3): abroad: true — на том же экране поставлена и вторая галочка, передача данных за рубеж; её строка — своя.
// Пишет строку family_consents (method screen, версии документов). Уже есть согласие — ничего не пишем, 200.
export async function POST(req: Request) {
  try {
    const raw = await readJson(req);
    const view = await requireFamily(familyToken(req, raw), "record");
    const body = Body.parse(raw ?? {});
    const st = body.storytellerId ? findStoryteller(view, body.storytellerId) : view.storyteller;
    if (!st) throw new AccessError("bad_request", (await apiT())("api.consent.noStoryteller"));
    if (body.abroad) {
      const ask = await crossBorderAsk(view.family);
      if (!ask) throw new AccessError("bad_request", (await apiT())("api.consent.abroadOff"));
      if (ask.state !== "given") await giveCrossBorder(view.family.id, "screen");
    }
    if (await recordingAllowed(view, st)) return ok({ storytellerId: st.id, already: true });
    const row = await giveConsent(view.family.id, st.id, "screen");
    return ok({ storytellerId: st.id, consentAt: row.created_at });
  } catch (e) {
    return errorResponse(e);
  }
}
