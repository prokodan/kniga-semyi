"use server";
// Т9 (#1080, флаг accounts_v1): принять приглашение соавтора — вошедший аккаунт вводит код из письма. Код подходит только
// к почте этого аккаунта; 5 неверных — приглашения на эту почту гаснут. Успех — «Мои книги» с книгой и ролью «соавтор» или «читатель» (Т10).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountsOn, clientIp, currentAccount } from "@/lib/auth/server";
import { apiT } from "@/lib/i18n/api";

function back(message: string): never {
  redirect(`/account/invite?${new URLSearchParams({ err: message }).toString()}`);
}

export async function acceptInviteAction(fd: FormData) {
  if (!accountsOn()) redirect("/account");
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent("/account/invite")}`);
  const t = await apiT();
  const r = await me.service.acceptInvite({ session: me, code: String(fd.get("code") ?? ""), ip: clientIp(await headers()) }).catch((e: unknown) => {
    console.error("[invite]", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return null;
  });
  if (!r) back(t("acc.err.generic"));
  if (r.ok) redirect(r.role === "viewer" ? "/account?joined=viewer" : "/account?joined=1");
  switch (r.error) {
    case "invalid":
      back(t("acc.inv.err.invalid"));
    case "wrong":
      back(t("acc.inv.err.wrong", { left: r.left }));
    case "locked":
      back(t("acc.inv.err.locked"));
    case "rate_limited":
      back(t("acc.inv.err.rate", { min: Math.ceil(r.retryAfterSec / 60) }));
    case "none":
      back(t("acc.inv.err.none"));
  }
}
