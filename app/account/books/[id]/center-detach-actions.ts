"use server";
// Ц6 (docs/v3/CENTERS.md §7.5): владелец отвязывает книгу от центра. Право — lib/authz (settings: только владелец). Центр из формы не берём.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import { detachBook } from "@/lib/centers/detach";
import { centersForMe } from "@/lib/centers/shown";
import { apiT } from "@/lib/i18n/api";

export async function detachAction(fd: FormData): Promise<void> {
  const id = String(fd.get("family") ?? "");
  if (!(await centersForMe()) || !/^[0-9a-f-]{36}$/i.test(id)) redirect("/account");
  const page = `/account/books/${id}`;
  const t = await apiT();
  let to = `${page}?${new URLSearchParams({ err: t("ch.detach.err") })}`;
  try {
    const a = await requireMemberAction(id, "settings");
    if (a.kind === "member" && (await detachBook(id, a.accountId))) to = `${page}?${new URLSearchParams({ ok: t("ch.detach.ok") })}`;
  } catch (e) {
    if (e instanceof AuthzError) to = e.verdict === "no_actor" ? `/login?next=${encodeURIComponent(page)}` : `${page}?${new URLSearchParams({ err: e.message })}`;
    else console.error("[centers] отвязка книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  revalidatePath(page);
  redirect(to);
}
