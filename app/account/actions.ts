"use server";
// S4 (#1167, флаги accounts_v1 и mail_lifecycle): переключатель «Напоминания о книге» в кабинете — то же, что отписка из письма.
// Касается только напоминаний («Давно не записывали», «Корни готовы»); служебные письма отписки не имеют.
import { redirect } from "next/navigation";
import { accountsOn, currentAccount } from "@/lib/auth/server";
import { lifecycleStore } from "@/lib/db/cabinet";

export async function setRemindersAction(fd: FormData) {
  if (!accountsOn()) redirect("/account");
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent("/account")}`);
  const off = String(fd.get("off") ?? "") === "1";
  const ok = await lifecycleStore()
    ?.setRemindersOff(me.accountId, off, new Date())
    .catch((e: unknown) => {
      console.error("[mail] напоминания:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
      return false;
    });
  // А-шапка (#1663, флаг account_nav): переключатель переехал в «Настройки» — туда и возвращаемся
  const back = String(fd.get("back") ?? "") === "settings" ? "/account/settings" : "/account";
  redirect(`${back}?reminders=${ok ? (off ? "off" : "on") : "err"}${back === "/account" ? "" : "#reminders"}`);
}
