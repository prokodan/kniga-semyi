"use server";
// Ц4 (docs/v3/CENTERS.md §12.2): волонтёры с личным кодом. Право org_manage, запись в журнал, потом правка. Код показываем один раз —
// ответом действия; в базе только подпись, поэтому «напомнить код» нельзя, можно выдать новый.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { codeKey, newVolunteerCode, volunteerCodeHmac } from "@/lib/centers/kiosk/codes";
import { requireTabletStore } from "@/lib/db/centers/kiosk";

const PAGE = "/center/volunteers";
/** Кодов 10 000, волонтёров в центре — десятки: совпадение редкое, столько попыток хватает с запасом. */
const TRIES = 20;

export interface VolunteerCodeState {
  code?: string;
  error?: "name" | "err";
}

/** Подобрать код, которого в центре ещё нет. */
async function withFreshCode<T>(e: OrgEntry, save: (hmac: string) => Promise<T | "taken">): Promise<{ code: string; saved: T } | null> {
  const key = codeKey();
  if (!key) return null;
  for (let i = 0; i < TRIES; i += 1) {
    const code = newVolunteerCode();
    const saved = await save(volunteerCodeHmac(key, e.org.id, code));
    if (saved !== "taken") return { code, saved: saved as T };
  }
  return null;
}

async function guarded(run: (e: OrgEntry) => Promise<VolunteerCodeState>): Promise<VolunteerCodeState> {
  try {
    return await run(await requireOrg("org_manage"));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] волонтёр:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return { error: "err" };
  }
}

export async function addVolunteerAction(_: VolunteerCodeState, fd: FormData): Promise<VolunteerCodeState> {
  return guarded(async (e) => {
    const name = String(fd.get("name") ?? "").trim().slice(0, 80);
    if (name.length < 2) return { error: "name" };
    const actor = await orgAudit(e, "volunteer_added", { stored: true });
    const r = await withFreshCode(e, (hmac) => requireTabletStore().addVolunteer(e.org.id, name, hmac, actor));
    revalidatePath(PAGE);
    return r ? { code: r.code } : { error: "err" };
  });
}

export async function newCodeAction(_: VolunteerCodeState, fd: FormData): Promise<VolunteerCodeState> {
  return guarded(async (e) => {
    const id = String(fd.get("id") ?? "").slice(0, 80);
    const actor = await orgAudit(e, "volunteer_code", { ref: `volunteer:${id}`, stored: true });
    const r = await withFreshCode(e, (hmac) => requireTabletStore().setCode(e.org.id, id, hmac, actor));
    revalidatePath(PAGE);
    return r?.saved === "ok" ? { code: r.code } : { error: "err" };
  });
}

export async function switchOffAction(_: VolunteerCodeState, fd: FormData): Promise<VolunteerCodeState> {
  return guarded(async (e) => {
    const id = String(fd.get("id") ?? "").slice(0, 80);
    const actor = await orgAudit(e, "volunteer_off", { ref: `volunteer:${id}`, stored: true });
    const ok = await requireTabletStore().switchOff(e.org.id, id, actor);
    revalidatePath(PAGE);
    return ok ? {} : { error: "err" };
  });
}
