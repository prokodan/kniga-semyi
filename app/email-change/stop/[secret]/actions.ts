"use server";
// Ф9 (#2042): «Это не я» — остановить смену почты. Флаг не спрашиваем: защита прежнего хозяина работает, пока заявка открыта.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp } from "@/lib/auth/server";
import { emailChange } from "@/lib/staff/email-change-server";

export async function stopEmailAction(fd: FormData) {
  const secret = String(fd.get("secret") ?? "");
  const h = await headers();
  const ec = emailChange(h);
  if (!ec || !/^[0-9a-f]{64}$/.test(secret)) redirect("/");
  const r = await ec.cancel({ secret, ip: clientIp(h) });
  redirect(`/email-change/stop/${secret}${r === "rate" ? "?err=rate" : ""}`);
}
