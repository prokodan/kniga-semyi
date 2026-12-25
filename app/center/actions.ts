"use server";
// Ц2 (флаг centers_v1): переключатель «Мои книги / Центр: …» и выход из админского режима. Имена полей — org.
import { redirect } from "next/navigation";
import { centersForMe } from "@/lib/centers/shown";
import { centerChoices } from "@/lib/centers/members";
import { chooseCenter } from "@/lib/centers/session";
import { leaveSupport } from "@/lib/centers/support-mode";

/** Открыть свой центр. Чужой или неизвестный id не меняет ничего: кабинет откроется тот же, что и был. */
export async function openCenterAction(fd: FormData): Promise<void> {
  if (!(await centersForMe())) redirect("/account");
  const id = String(fd.get("org") ?? "");
  if ((await centerChoices()).some((c) => c.id === id)) {
    await leaveSupport();
    await chooseCenter(id);
  }
  redirect("/center");
}

export async function leaveSupportAction(): Promise<void> {
  const orgId = await leaveSupport(); // Ф3: выйти из админского режима можно всегда, даже когда центры уже закрыли
  redirect(orgId ? `/admin/centers/${orgId}` : "/center");
}
