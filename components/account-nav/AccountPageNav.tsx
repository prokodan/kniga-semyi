// А2 (#1665, флаг account_nav): правый край шапки экранов аккаунта (EntryShellV3: /account, «Покупки», «Настройки»,
// «Безопасность», приглашение, кабинет книги, передача книги) — та же дверь, что в шапке книги: кружок с меню или «Войти».
// Сессия — только через lib/auth (currentAccount); сбой — шапка без двери, страница работает как раньше.
import { initialOf } from "@/lib/account/profile";
import { accountLoginHref, accountPageNav, type NavState } from "@/lib/account/nav";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { centerChoices } from "@/lib/centers/members";
import { flag } from "@/lib/flags";
import { AccountMenu, LoginLink } from "./AccountMenu";

async function stateFor(): Promise<NavState> {
  const flagOn = flag("account_nav");
  const ready = flagOn && accountsOn() && authService().ok;
  if (!ready) return accountPageNav({ flagOn, accountsReady: false, signedIn: null });
  try {
    const me = await currentAccount();
    if (!me) return accountPageNav({ flagOn, accountsReady: true, signedIn: null });
    const [name, masked] = await Promise.all([me.service.displayName(me.accountId).catch(() => null), me.service.maskedEmail(me.accountId).catch(() => null)]);
    return accountPageNav({ flagOn, accountsReady: true, signedIn: { initial: initialOf(name, masked) } });
  } catch (e) {
    console.error("[account-nav] шапка аккаунта:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

/** next — адрес этого экрана для «Войти» (только /account…). */
export async function AccountPageNav({ next }: { next: string }) {
  const s = await stateFor();
  if (!s) return null;
  if (s.kind === "menu") return <AccountMenu initial={s.initial} photo={s.photo} centers={await centerChoices()} />;
  return <LoginLink href={accountLoginHref(next)} />;
}
