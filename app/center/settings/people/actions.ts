"use server";
// Ц2 (docs/v3/CENTERS.md §6): сотрудники центра. Каждое действие — право org_people со свежим кодом (requireOrg), запись в журнал и только
// потом правка. Команда в админском режиме — только суперадмин (can.ts). Центр берётся из входа, а не из формы: чужой id сотрудника или приглашения в своём центре просто не найдётся.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authService, requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { mailManagers } from "@/lib/centers/mail-account";
import { inviteMember } from "@/lib/centers/people";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { getT } from "@/lib/i18n/server";
import { centerMailUrl } from "@/lib/mail/centers/send";
import type { MemberRole } from "@/lib/types";
import type { PeopleNote } from "./notes";

const PAGE = "/center/settings/people";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const roleOf = (fd: FormData): MemberRole | null => {
  const r = str(fd, "role");
  return r === "manager" || r === "staff" ? r : null;
};

/** А2 (#1870): человека позвала команда — руководители узнают об этом письмом. true — писать некому или письмо ушло каждому. */
async function tellManagers(e: OrgEntry, origin: string): Promise<boolean> {
  try {
    const managers = (await requireDeskStore().members(e.org.id)).filter((m) => m.role === "manager" && !m.removed_at).length;
    if (!managers) return true;
    return (await mailManagers(e.org, { kind: "team_invited", center: e.org.name, url: centerMailUrl(PAGE, origin) })) >= managers;
  } catch (err) {
    console.error("[centers] письмо о приглашении:", err instanceof Error ? err.message.slice(0, 120) : "ошибка");
    return false;
  }
}

/** Проверить право, сделать и вернуться с одной строкой результата. */
async function act(run: (e: OrgEntry) => Promise<PeopleNote>): Promise<never> {
  let to = `${PAGE}?r=err`;
  try {
    to = `${PAGE}?r=${await run(await requireOrg("org_people"))}`;
  } catch (e) {
    if (e instanceof AuthzError) to = e.verdict === "need_reauth" ? PAGE : "/center";
    else console.error("[centers] сотрудники:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

export async function inviteAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    const role = roleOf(fd);
    const auth = authService();
    if (!role || !auth.ok) return "err";
    const origin = requestOrigin(await headers()) ?? "";
    const r = await inviteMember(
      { service: auth.service, store: requireDeskStore() },
      {
        org: e.org,
        email: str(fd, "email"),
        role,
        by: e.actor.accountId ?? null,
        actor: await orgAudit(e, "member_invited", { stored: true }),
        origin,
        lang: (await getT()).locale,
      },
    );
    if (!r.ok) return r.error;
    return e.actor.role !== "org_support" || (await tellManagers(e, origin)) ? "sent" : "untold";
  });
}

export async function setRoleAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    const role = roleOf(fd);
    if (!role) return "err";
    const r = await requireDeskStore().setRole(e.org.id, str(fd, "id"), role, await orgAudit(e, "member_role", { stored: true }));
    return r === "ok" ? "role" : r === "last_manager" ? "last" : "gone";
  });
}

export async function removeAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    const r = await requireDeskStore().removeMember(e.org.id, str(fd, "id"), await orgAudit(e, "member_removed", { stored: true }));
    return r === "ok" ? "removed" : r === "last_manager" ? "last" : "gone";
  });
}

export async function revokeInviteAction(fd: FormData): Promise<void> {
  await act(async (e) => ((await requireDeskStore().revokeInvite(e.org.id, str(fd, "id"), await orgAudit(e, "invite_revoked", { stored: true }))) ? "revoked" : "gone"));
}
