"use server";
// Ц2 (docs/v3/CENTERS.md §6): «Присоединиться». Ссылка проверяется заново, аккаунт — тот, на чью почту ушло письмо. Приняли — открываем
// этот центр. Любая недействующая ссылка — один и тот же экран.
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { centersForMe } from "@/lib/centers/shown";
import { joinCenter } from "@/lib/centers/people";
import { chooseCenter, dropSupportCookie } from "@/lib/centers/session";

export async function joinAction(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "");
  if (!(await centersForMe()) || !/^[0-9a-f]{64}$/.test(token)) redirect("/center");
  const page = `/center/join/${token}`;
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent(page)}`);
  const { r, orgId } = await joinCenter(token, me);
  if (r !== "ok" || !orgId) redirect(page);
  await dropSupportCookie();
  await chooseCenter(orgId);
  redirect("/center");
}
