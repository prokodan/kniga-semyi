"use server";
// А-шапка (#1663, флаг account_nav): «Настройки» — имя и удаление аккаунта. Сессия — только lib/auth; удаление — опасное
// действие: код не старше 10 минут (AuthService.deleteAccount проверяет fresh сам), владельцу книги — отказ.
import { redirect } from "next/navigation";
import { accountsOn, clearSessionCookie, requireAccount } from "@/lib/auth/server";
import { flag } from "@/lib/flags";

const HERE = "/account/settings";

function gate() {
  if (!accountsOn() || !flag("account_nav")) redirect("/account");
}

export async function setNameAction(fd: FormData) {
  gate();
  const me = await requireAccount(HERE);
  const r = await me.service.setDisplayName(me.accountId, fd.get("name") ?? "").catch((e: unknown) => {
    console.error("[account] имя:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  });
  redirect(`${HERE}?name=${r === null ? "err" : r.ok ? "ok" : r.error}#name`);
}

export async function deleteAccountAction(fd: FormData) {
  gate();
  const me = await requireAccount(HERE);
  if (String(fd.get("confirm") ?? "") !== "1") redirect(`${HERE}?del=need#delete`);
  const r = await me.service.deleteAccount(me).catch((e: unknown) => {
    console.error("[account] удаление аккаунта:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return "err" as const;
  });
  if (r === "ok" || r === "gone") {
    await clearSessionCookie();
    console.info("[account] аккаунт удалён владельцем аккаунта (свежий код)");
    redirect("/");
  }
  redirect(`${HERE}?del=${r === "need_reauth" ? "reauth" : r}#delete`);
}
