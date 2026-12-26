"use server";
// S4 (#1167, флаги accounts_v1 и mail_lifecycle): переключатель «Напоминания о книге» в кабинете — то же, что отписка из письма.
// Касается только напоминаний («Давно не записывали», «Корни готовы»); служебные письма отписки не имеют.
import { redirect } from "next/navigation";
import { accountBookList, type AccountBookBrief } from "@/lib/account/books";
import { accountsOn, currentAccount } from "@/lib/auth/server";
import { centerChoices, type CenterChoice } from "@/lib/centers/members";
import { lifecycleStore } from "@/lib/db/cabinet";
import { emailChange } from "@/lib/staff/email-change-server";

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

/**
 * #2143: «Это не я» из кабинета — остановить смену почты, которую начала поддержка. Аккаунт — из сессии, поэтому чужую заявку этим не
 * остановить. Флаг support_email_change не спрашиваем: защита хозяина работает, пока заявка открыта (как ссылка из письма).
 */
export async function stopSupportEmailAction(fd: FormData) {
  if (!accountsOn()) redirect("/account");
  const back = String(fd.get("back") ?? "") === "security" ? "/account/security" : "/account";
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent(back)}`);
  const state = await (async () => emailChange()?.cancelByOwner({ accountId: me.accountId, id: String(fd.get("id") ?? "") }))().catch((e: unknown) => {
    console.error("[email-change] кабинет:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return undefined;
  });
  redirect(`${back}?sem=${!state ? "err" : state === "applied" ? "applied" : "stopped"}`);
}

export type MyBooks = { state: "ok"; books: AccountBookBrief[]; centers: CenterChoice[] } | { state: "login" } | { state: "off" } | { state: "error" };

/**
 * Р2б (флаг books_nav): книги для листа «Книга: … ▾» — читаем, только когда лист открыли. Отдаём книги вошедшего аккаунта и
 * никого больше (права — lib/account/books.ts); не вошёл — «login», аккаунты выключены — «off». Ничего не меняет.
 */
export async function myBooksAction(): Promise<MyBooks> {
  if (!accountsOn()) return { state: "off" };
  try {
    const me = await currentAccount();
    if (!me) return { state: "login" };
    const books = await accountBookList(me);
    return books ? { state: "ok", books, centers: await centerChoices() } : { state: "off" };
  } catch (e) {
    console.error("[my-books] лист книг:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return { state: "error" };
  }
}
