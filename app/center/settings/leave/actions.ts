"use server";
// Ц6 (docs/v3/CENTERS.md §7.5, §12.2): «Начать закрытие» и «Передумать». Право org_leave — руководитель со свежим кодом; название центра набирают
// руками, чтобы не нажать случайно. У команды этого права нет: она закрывает центр из админки, с причиной.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { sameName, startLeave, undoLeave } from "@/lib/centers/leave";
import type { LeaveNote } from "./notes";

const PAGE = "/center/settings/leave";

async function act(run: (e: OrgEntry) => Promise<LeaveNote>): Promise<never> {
  let to = `${PAGE}?r=err`;
  try {
    const e = await requireOrg("org_leave");
    to = `${PAGE}?r=${await run(e)}`;
  } catch (e) {
    if (e instanceof AuthzError) to = e.verdict === "need_reauth" ? PAGE : "/center";
    else console.error("[centers] закрытие центра:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

export async function leaveAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    if (!sameName(String(fd.get("name") ?? ""), e.org.name)) return "name";
    const actor = await orgAudit(e, "center_leaving", { stored: true });
    return (await startLeave(e.org.id, actor, requestOrigin(await headers()) ?? "")) === "ok" ? "started" : "gone";
  });
}

export async function stayAction(): Promise<void> {
  await act(async (e) => {
    const actor = await orgAudit(e, "center_stays", { stored: true });
    return ({ ok: "stayed", late: "late", not_leaving: "gone" } as const)[await undoLeave(e.org.id, actor)];
  });
}
