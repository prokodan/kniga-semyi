import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.7): вход в админский режим и выход из него. Вход: сначала обе строки журнала, потом cookie — журнал не
// записался, режима нет. Выход закрывает режим всегда: не записалась строка о выходе — cookie всё равно удалена, меньше доступа не хуже.
import { supportKey } from "@/lib/authz/center-actor";
import { actorFor, AuthzError, requireOrgsStaff } from "@/lib/authz/server";
import type { ReasonCode } from "@/lib/privacy/config";
import { requireCenterStore } from "@/lib/db/centers";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { logTeamAction, orgAudit } from "./events";
import { dropSupportCookie, setSupportCookie } from "./session";
import { makeSupportPass } from "./support-token";

export async function enterSupport(orgId: string, reason: ReasonCode, ticket: string | null): Promise<void> {
  const staff = await requireOrgsStaff("orgs_manage");
  const key = supportKey();
  if (!key || !("staffId" in staff) || !(await requireCenterStore().org(orgId))) throw new AuthzError("forbidden");
  await logTeamAction(staff, orgId, "support_in", { reason, ticket });
  await requireDeskStore().log(orgId, { kind: "support", ref: staff.staffId }, "support_in");
  await setSupportCookie(makeSupportPass(key, orgId, staff.staffId));
}

/** Центр, из которого вышли; null — режима и не было. */
export async function leaveSupport(): Promise<string | null> {
  const actor = await actorFor("center");
  const orgId = actor?.kind === "center" && actor.role === "org_support" ? actor.orgId : null;
  if (orgId && actor?.kind === "center") {
    await orgAudit({ actor, org: { id: orgId } }, "support_out").catch((e: unknown) => {
      console.error("[centers] выход из админского режима не записан:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    });
  }
  await dropSupportCookie();
  return orgId;
}
