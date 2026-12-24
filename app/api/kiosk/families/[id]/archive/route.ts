import { z } from "zod";
import { eventActor } from "@/lib/centers/events";
import { tabletEntry } from "@/lib/centers/start";
import { getKioskStore, KioskError } from "../../../_lib/store";
import { kioskError, ok, readJson, requireKioskApi } from "../../../_lib/http";

export const dynamic = "force-dynamic";

const Body = z.object({ consent: z.boolean() });

// POST /api/kiosk/families/:id/archive — отдельная галочка семьи «передать в архив АКНЦ»: { consent: true | false }.
// Одна галочка — ответ на оба вопроса (сотрудникам и на экране). Только для книг этого центра.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const orgId = await requireKioskApi(); // галочка согласия ставится на планшете — работа волонтёра (kiosk)
    const { id } = await ctx.params;
    const { consent } = Body.parse((await readJson(req)) ?? {});
    const tablet = await tabletEntry(); // Ц5: в журнал центра — волонтёр этого планшета, а не общий PIN
    if (!(await getKioskStore().setArchiveConsent(orgId, id, consent, tablet ? eventActor(tablet.actor) : undefined))) throw new KioskError("not_found", "Карточка не найдена");
    return ok({ familyId: id, archiveConsent: consent });
  } catch (e) {
    return kioskError(e);
  }
}
