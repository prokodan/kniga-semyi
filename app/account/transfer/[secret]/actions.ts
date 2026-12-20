"use server";
// А2 (#1667, решение Данила 20.12, флаг account_nav): получатель подтверждает передачу владения книгой. Сессия — lib/auth
// (вошёл тот аккаунт, которому передают); членство в книге — lib/authz (requireMemberAction, read); смена ролей одной
// транзакцией — AuthService.confirmTransfer. Письма старому и новому владельцу — там же.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { requireMemberAction } from "@/lib/authz/server";
import { flag } from "@/lib/flags";
import { apiT } from "@/lib/i18n/api";
import { cabinetLoginUrl } from "@/lib/mail/recipient";

const isToken = (s: string) => /^[0-9a-f]{64}$/.test(s);

async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https")).split(",")[0]!.trim();
  return `${proto}://${host}`;
}

export async function confirmTransferAction(fd: FormData) {
  if (!accountsOn() || !flag("account_nav")) redirect("/account");
  const token = String(fd.get("token") ?? "");
  if (!isToken(token)) redirect("/account");
  const here = `/account/transfer/${token}`;
  const me = await requireAccount(here);
  const view = await me.service.transferForToken(me, token).catch(() => null);
  if (!view?.ok) redirect(`${here}?err=${view ? view.error : "gone"}`);
  let err: string | null = null;
  try {
    await requireMemberAction(view.familyId, "read"); // получатель — участник книги (роль из базы, lib/authz)
    const o = await origin();
    const r = await me.service.confirmTransfer(me, token, (familyId) => cabinetLoginUrl(familyId, o));
    if (!r.ok) err = r.error;
  } catch (e) {
    console.error("[account] передача книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    err = "not_member";
  }
  if (err) redirect(`${here}?err=${err}`);
  const t = await apiT();
  redirect(`/account/books/${view.familyId}?${new URLSearchParams({ ok: t("at.trp.done") }).toString()}`);
}
