import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.7, угрозы У15 и У19): журнал центра. Правило одно: сначала запись, потом действие — не записалось, значит
// исключение, и действия нет. Команда в админском режиме пишет две строки: журнал сервиса (access_log, его читаем мы) и журнал центра
// (org_events, его читает руководитель). В ref — только вид и id: имён, почты, адресов и текстов в журнале нет.
import { headers } from "next/headers";
import { clientIp } from "@/app/admin/ai/_lib/attempts";
import { ipHash } from "@/app/admin/_lib/privacy";
import { actorFor, AuthzError, type CenterRoleActor } from "@/lib/authz/server";
import type { Actor } from "@/lib/authz/types";
import { appendAccessLog } from "@/lib/db/access-log";
import type { CenterActor } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { newRules } from "./old-cabinet";
import { centersOn } from "./on";

/** Кто сделал — строкой журнала: вид и короткий id, без имён. */
export function eventActor(a: CenterRoleActor): CenterActor {
  switch (a.role) {
    case "org_manager":
      return { kind: "manager", ref: a.accountId ?? null };
    case "org_staff":
      return { kind: "staff", ref: a.accountId ?? null };
    case "org_support":
      return { kind: "support", ref: a.supportId ?? null };
    case "org_tablet":
      return { kind: "tablet", ref: a.tabletId ?? null };
    case "volunteer":
      return a.via === "tablet" ? { kind: "volunteer", ref: a.volunteerId ?? a.tabletId ?? null } : { kind: "pin", ref: a.volunteerId ?? null };
    case "org_admin":
      return { kind: "pin", ref: null };
  }
}

export interface EventNote {
  /** вид:id — «volunteer:…», «tablet:…» */
  ref?: string | null;
  /** Причина и номер обращения: вход в админский режим */
  reason?: string | null;
  ticket?: string | null;
}

/** Строка журнала сервиса о действии команды в центре. */
export async function logTeamAction(staff: Actor, orgId: string, action: string, note: EventNote = {}): Promise<void> {
  if (staff.kind !== "superadmin" && staff.kind !== "operator") throw new AuthzError("forbidden");
  await appendAccessLog({
    actor_kind: staff.kind,
    actor_id: staff.staffId,
    family_id: null,
    action: `org_${action}`.slice(0, 30),
    resource: `org:${orgId}${note.ref ? ` ${note.ref}` : ""}`,
    reason_code: note.reason ?? null,
    ticket: note.ticket ?? null,
    ip_hash: ipHash(clientIp(await headers())),
  });
}

/**
 * Записать действие ДО того, как его сделать. stored — хранилище само пишет org_events той же транзакцией (DeskStore): тогда здесь
 * только журнал сервиса для админского режима.
 */
export async function orgAudit(e: { actor: CenterRoleActor; org: { id: string } }, action: string, note: EventNote & { stored?: boolean } = {}): Promise<CenterActor> {
  const who = eventActor(e.actor);
  if (e.actor.role === "org_support") {
    const staff = await actorFor("staff");
    if (!staff) throw new AuthzError("no_actor");
    await logTeamAction(staff, e.org.id, action, note);
  }
  if (!note.stored) await requireDeskStore().log(e.org.id, who, action, note.ref ?? null);
  return who;
}

/** То же для прежних ручек кабинета, у которых есть только центр (requireCenterApi). Без centers_v1 и пока АКНЦ не переведён (Ф3), журнала центра нет. */
export async function auditCenter(orgId: string, action: string, ref?: string | null): Promise<void> {
  if (!(await newRules(centersOn(), orgId))) return;
  const actor = await actorFor("center");
  if (actor?.kind !== "center" || actor.orgId !== orgId) throw new AuthzError("no_actor");
  await orgAudit({ actor, org: { id: orgId } }, action, { ref });
}
