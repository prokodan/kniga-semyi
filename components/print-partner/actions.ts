"use server";
// П2 (docs/v3/PRINT.md §5): какой кабинет открыт. Cookie сама прав не даёт: чужого партнёра вход не откроет (lib/authz/print-actor.ts).
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthzError, requirePartner, type PartnerEntry } from "@/lib/authz/server";
import { PARTNER_VIEW_COOKIE } from "@/lib/print/cookies";
import { choosePartner } from "@/lib/print/partner/session";

async function entered(): Promise<PartnerEntry> {
  try {
    return await requirePartner("print_view");
  } catch (e) {
    if (e instanceof AuthzError) redirect("/print");
    throw e;
  }
}

export async function switchPartnerAction(fd: FormData): Promise<void> {
  await entered();
  await choosePartner(String(fd.get("partner") ?? ""));
  redirect("/print");
}

/** «Закончить просмотр»: сотрудник команды возвращается в админку. */
export async function leaveViewAction(): Promise<void> {
  const { actor } = await entered();
  if (actor.role !== "print_view") redirect("/print");
  (await cookies()).delete(PARTNER_VIEW_COOKIE);
  redirect("/admin/print");
}
