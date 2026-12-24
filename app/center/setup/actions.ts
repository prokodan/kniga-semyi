"use server";
// Ц3: «Пропустить» шаг мастера — логотип или сотрудников. Только отметка у своего центра; сам шаг остаётся открытым.
import { redirect } from "next/navigation";
import { AuthzError, requireOrg } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { applyStore, SETUP_SKIP, type SetupSkip } from "@/lib/db/centers/apply";

export async function skipStepAction(fd: FormData): Promise<void> {
  const raw = String(fd.get("step") ?? "");
  let to = "/center/setup?r=err";
  try {
    const e = await requireOrg("org_brand");
    if (raw in SETUP_SKIP && (await applyStore().skipSetup(e.org.id, raw as SetupSkip, await orgAudit(e, "setup_skipped", { stored: true })))) to = "/center/setup";
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] мастер:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}
