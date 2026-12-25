"use server";
// Ц5 (docs/v3/CENTERS.md §4.5): ответ центру по ссылке семьи — только у книги без владельца. Право — lib/authz: по ссылке книги с владельцем
// отвечает рассказчик, а у него такого ответа нет; ссылка, открытая у центра (сотрудник, планшет), — тоже не семья.
import { redirect } from "next/navigation";
import { AuthzError, requireFamilyLink } from "@/lib/authz/server";
import { centerForMe, centersForMe } from "@/lib/centers/shown";
import { AccessError } from "@/lib/db/access";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import type { AccessNote } from "./notes";

export async function answerByLinkAction(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "");
  const yes = fd.get("yes") === "yes";
  if (!(await centersForMe()) || !token) redirect("/");
  let note: AccessNote = "err";
  try {
    const { actor, familyId } = await requireFamilyLink(token, "edit");
    const ask = await requireCenterBooksStore().openRequest(familyId);
    if (actor.kind !== "link" || actor.narrator || !ask || !(await centerForMe(ask.orgId))) note = "gone";
    else {
      const done = await requireCenterBooksStore().answer(familyId, String(fd.get("request") ?? ""), { yes, by: "narrator", accountId: null, actor: { kind: "family", ref: null } });
      note = done ? (yes ? "yes" : "no") : "gone";
    }
  } catch (e) {
    if (e instanceof AuthzError || e instanceof AccessError) note = "gone";
    else console.error("[centers] ответ по ссылке:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(`/f/${encodeURIComponent(token)}?access=${note}`);
}
