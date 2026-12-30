"use server";
// П2 (docs/v3/PRINT.md §5): «Присоединиться». Ссылка проверяется заново, аккаунт — той почты, на которую ушло письмо. Приняли — открываем этот
// кабинет. Повторное нажатие тем же человеком тоже ведёт в кабинет: доступ у него уже есть.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { PARTNER_VIEW_COOKIE } from "@/lib/print/cookies";
import { printPartnersOn } from "@/lib/print/on";
import { joinPartner } from "@/lib/print/partner/invites";
import { choosePartner } from "@/lib/print/partner/session";

export async function joinPrintAction(fd: FormData): Promise<void> {
  const token = String(fd.get("token") ?? "");
  if (!printPartnersOn() || !/^[0-9a-f]{64}$/.test(token)) redirect("/print");
  const page = `/print/join/${token}`;
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent(page)}`);
  const { r, partnerId } = await joinPartner(token, me);
  if (r !== "ok" || !partnerId) redirect(page);
  (await cookies()).delete(PARTNER_VIEW_COOKIE);
  await choosePartner(partnerId);
  redirect("/print");
}
