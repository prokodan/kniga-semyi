import { z } from "zod";
import { getCenterSource } from "../_lib/source";
import { auditCenter } from "@/lib/centers/events";
import { inSupportMode } from "@/lib/centers/support";
import { centerError, loadCenter, ok, readJson, requireCenterApi } from "../_lib/http";

export const dynamic = "force-dynamic";

// GET /api/center/volunteers — все волонтёры (и отключённые) с числом сессий.
export async function GET() {
  try {
    const orgId = await requireCenterApi("org_view");
    return ok({ volunteers: (await loadCenter(orgId)).volunteers });
  } catch (e) {
    return centerError(e);
  }
}

/** Админский режим имён не получает: отключил — ответ без карточки волонтёра (§5.7). */
const done = async (volunteer: { id: string }) => ok({ volunteer: (await inSupportMode()) ? { id: volunteer.id } : volunteer });

const Add = z.object({ name: z.string().trim().min(2).max(80) });

// POST /api/center/volunteers — { name }: добавить волонтёра (отключённого с тем же именем — включить обратно).
export async function POST(req: Request) {
  try {
    const orgId = await requireCenterApi("org_manage");
    const { name } = Add.parse((await readJson(req)) ?? {});
    await auditCenter(orgId, "volunteer_added");
    return done(await getCenterSource().addVolunteer(orgId, name));
  } catch (e) {
    return centerError(e);
  }
}

const Toggle = z.object({ id: z.string().min(1).max(80), active: z.boolean() });

// PATCH /api/center/volunteers — { id, active }: отключить / включить. Отключённого нет в списке киоска,
// но его прошлые сессии сохраняются.
export async function PATCH(req: Request) {
  try {
    const orgId = await requireCenterApi("org_manage");
    const { id, active } = Toggle.parse((await readJson(req)) ?? {});
    await auditCenter(orgId, active ? "volunteer_on" : "volunteer_off", `volunteer:${id}`);
    return done(await getCenterSource().setVolunteerActive(orgId, id, active));
  } catch (e) {
    return centerError(e);
  }
}
