"use server";
// Ф9 (#2042): код с новой почты. Все проверки — lib/staff/email-change.ts (пять попыток на письмо, лимит на адрес, срок); в адрес страницы
// возвращаем только вид отказа, не код.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp } from "@/lib/auth/server";
import { emailChange, supportEmailOn } from "@/lib/staff/email-change-server";

export async function confirmEmailAction(fd: FormData) {
  const secret = String(fd.get("secret") ?? "");
  if (!supportEmailOn() || !/^[0-9a-f]{64}$/.test(secret)) redirect("/");
  const h = await headers();
  const ec = emailChange(h);
  if (!ec) redirect("/");
  const r = await ec.confirm({ secret, code: String(fd.get("code") ?? ""), ip: clientIp(h) });
  redirect(`/email-change/confirm/${secret}${r.ok ? "" : `?err=${r.error}`}`);
}
