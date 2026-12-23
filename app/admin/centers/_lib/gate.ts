import "server-only";
// Ц2 (флаг centers_v1, docs/v3/CENTERS.md §12.5): вход в админку центров. Каждая страница app/admin/centers/** начинается с centersPage(право),
// каждое действие — с centersAction(право). Флаг выключен — раздела нет (404); прав нет — на /admin. Право — requireOrgsStaff (lib/authz).
import { notFound, redirect } from "next/navigation";
import { AuthzError, requireOrgsStaff } from "@/lib/authz/server";
import { centersOn } from "@/lib/centers/on";
import type { CenterActor } from "@/lib/db/centers";
import { backWith } from "../../_lib/super";

export type OrgsAction = Parameters<typeof requireOrgsStaff>[0];
export type OrgsStaff = Awaited<ReturnType<typeof requireOrgsStaff>>;

export async function centersPage(action: OrgsAction = "orgs_view"): Promise<OrgsStaff> {
  if (!centersOn()) notFound();
  try {
    return await requireOrgsStaff(action);
  } catch {
    redirect("/admin");
  }
}

/** Нет права или свежего кода — назад на path со словами, что делать. */
export async function centersAction(path: string, action: OrgsAction): Promise<{ staff: OrgsStaff; actor: CenterActor }> {
  if (!centersOn()) notFound();
  try {
    const staff = await requireOrgsStaff(action);
    return { staff, actor: { kind: "support", ref: staff.staffId } };
  } catch (e) {
    const reauth = e instanceof AuthzError && e.verdict === "need_reauth";
    backWith(path, "err", reauth ? `Подтвердите вход: войдите кодом ещё раз (/login?next=${path}) — код действует 10 минут.` : "Нет прав на это действие или сессия истекла — войдите в /admin ещё раз.");
  }
}
