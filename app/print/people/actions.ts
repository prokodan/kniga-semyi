"use server";
// П2 (docs/v3/PRINT.md §5): сотрудники типографии. Каждое действие — право print_people со свежим кодом. Типография берётся из входа, а не из
// формы: чужой сотрудник или чужое приглашение просто не найдётся.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authService, requestOrigin } from "@/lib/auth/server";
import { AuthzError, requirePartner, type PartnerEntry } from "@/lib/authz/server";
import { printDesk } from "@/lib/db/print/partner";
import { getT } from "@/lib/i18n/server";
import type { DeskActor, PrintDesk } from "@/lib/print/partner/desk";
import { inviteToPartner } from "@/lib/print/partner/invites";
import type { PartnerRole } from "@/lib/print/types";
import type { PeopleNote } from "./notes";

const PAGE = "/print/people";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const roleOf = (fd: FormData): PartnerRole | null => {
  const r = str(fd, "role");
  return r === "manager" || r === "staff" ? r : null;
};

async function act(run: (e: PartnerEntry, desk: PrintDesk, by: DeskActor) => Promise<PeopleNote>): Promise<never> {
  let to = `${PAGE}?r=err`;
  try {
    const e = await requirePartner("print_people");
    const desk = printDesk();
    if (desk) to = `${PAGE}?r=${await run(e, desk, { side: "partner", id: e.actor.accountId ?? "" })}`;
  } catch (e) {
    if (e instanceof AuthzError) to = e.verdict === "need_reauth" ? PAGE : "/print";
    else console.error("[print] сотрудники:", e instanceof Error ? e.name : "ошибка");
  }
  redirect(to);
}

export async function inviteAction(fd: FormData): Promise<void> {
  await act(async (e, desk, by) => {
    const role = roleOf(fd);
    const auth = authService();
    if (!role || !auth.ok) return "err";
    const origin = requestOrigin(await headers()) ?? "";
    const r = await inviteToPartner({ service: auth.service, desk }, { partner: e.partner, email: str(fd, "email"), role, by, origin, lang: (await getT()).locale });
    return r.ok ? "sent" : r.code;
  });
}

export async function setRoleAction(fd: FormData): Promise<void> {
  await act(async (e, desk, by) => {
    const role = roleOf(fd);
    if (!role) return "err";
    const r = await desk.setRole(e.partner.id, str(fd, "id"), role, by);
    return r === "ok" ? "role" : r === "last_manager" ? "last" : "gone";
  });
}

export async function removeAction(fd: FormData): Promise<void> {
  await act(async (e, desk, by) => {
    const r = await desk.remove(e.partner.id, str(fd, "id"), by);
    return r === "ok" ? "removed" : r === "last_manager" ? "last" : "gone";
  });
}

export async function revokeInviteAction(fd: FormData): Promise<void> {
  await act(async (e, desk, by) => ((await desk.revokeInvite(e.partner.id, str(fd, "id"), by)) ? "revoked" : "gone"));
}
