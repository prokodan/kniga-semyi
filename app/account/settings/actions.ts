"use server";
// А-шапка (#1663, флаг account_nav): «Настройки» — имя и удаление аккаунта. Сессия — только lib/auth; удаление — опасное
// действие: код не старше 10 минут (AuthService.deleteAccount проверяет fresh сам), владельцу книги — отказ.
// А2 (#1667, решение 20.12): участие в чужих книгах снимается (журнал книги), заказы остаются у книг обезличенно, письмо «аккаунт удалён».
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountsOn, clearSessionCookie, requireAccount } from "@/lib/auth/server";
import { flag } from "@/lib/flags";

const HERE = "/account/settings";

/** Адрес сайта запроса — для кнопки в письме «аккаунт удалён» (как в кабинете книги). */
async function origin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https")).split(",")[0]!.trim();
  return `${proto}://${host}`;
}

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
  const o = await origin();
  const r = await me.service.deleteAccount(me, { url: `${o}/` }).catch((e: unknown) => {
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
