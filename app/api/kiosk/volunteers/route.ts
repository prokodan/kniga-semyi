import { z } from "zod";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { currentVolunteerId, setCurrentVolunteer } from "../_lib/session";
import { getKioskStore, KioskError } from "../_lib/store";
import { kioskError, KioskAuthError, ok, readJson, requireKioskApi } from "../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/kiosk/volunteers — активные волонтёры из kiosk_volunteers.
export async function GET() {
  try {
    const orgId = await requireKioskApi();
    const list = await getKioskStore().listVolunteers(orgId);
    // Ц4: на планшете центра волонтёр известен по коду — остальные имена ему не нужны
    const me = (await kioskNow()).kind === "tablet" ? await currentVolunteerId() : null;
    return ok({ volunteers: me ? list.filter((v) => v.id === me) : list });
  } catch (e) {
    return kioskError(e);
  }
}

const Body = z.union([z.object({ id: z.string().min(1).max(80) }), z.object({ name: z.string().trim().min(2).max(80) })]);

// POST /api/kiosk/volunteers — выбрать волонтёра планшета: { id } из списка или { name } — новый (или найденный по имени).
// Ответ: { volunteer }. Выбор запоминается в cookie до конца дня.
export async function POST(req: Request) {
  try {
    const orgId = await requireKioskApi();
    if ((await kioskNow()).kind === "tablet") throw new KioskAuthError("Волонтёра на этом планшете меняет код");
    const body = Body.parse((await readJson(req)) ?? {});
    const store = getKioskStore();
    const volunteer = "id" in body ? await store.getVolunteer(orgId, body.id) : await store.addVolunteer(orgId, body.name);
    if (!volunteer) throw new KioskError("not_found", "Такого волонтёра нет в списке");
    await setCurrentVolunteer(volunteer.id);
    return ok({ volunteer });
  } catch (e) {
    return kioskError(e);
  }
}
