// А-шапка (#1663, флаг account_nav): правый край шапки книги — собирается на сервере и ставится в SiteHeaderV3 (aside).
// Права и сессия — только через lib/auth (currentAccount, ownerNotice); новых сессий и проверок мимо них нет.
// Сбой базы или входа не ломает страницу книги: шапка просто без двери (как при выключенном флаге).
import { initialOf } from "@/lib/account/profile";
import { navHrefs, navState, type NavState } from "@/lib/account/nav";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { centerChoices } from "@/lib/centers/members";
import { flag } from "@/lib/flags";
import { AccountMenu, LoginLink, SaveBook } from "./AccountMenu";

interface Props {
  family: { id: string; labs?: readonly string[] | null };
  /** ссылка, по которой открыта книга — для «Сохранить книгу» (claim) и возврата после входа */
  token: string;
}

async function stateFor(family: Props["family"]): Promise<NavState> {
  const flagOn = flag("account_nav", { familyId: family.id, labs: family.labs ?? null });
  const a = flagOn && accountsOn() ? authService() : null;
  if (!flagOn || !a?.ok) return navState({ flagOn, accountsReady: false, signedIn: null, hasOwner: null });
  try {
    const me = await currentAccount();
    if (me) {
      const [name, masked] = await Promise.all([
        me.service.displayName(me.accountId).catch(() => null),
        me.service.maskedEmail(me.accountId).catch(() => null),
      ]);
      // фото в аккаунте пока нет (поля нет) — всегда инициал; появится фото — передать его сюда
      return navState({ flagOn, accountsReady: true, signedIn: { initial: initialOf(name, masked) }, hasOwner: null });
    }
    const n = await a.service.ownerNotice(family.id);
    return navState({ flagOn, accountsReady: true, signedIn: null, hasOwner: n ? n.hasOwner : null });
  } catch (e) {
    console.error("[account-nav] шапка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export async function AccountNav({ family, token }: Props) {
  const s = await stateFor(family);
  if (!s) return null;
  const href = navHrefs(token);
  if (s.kind === "menu") return <AccountMenu initial={s.initial} photo={s.photo} centers={await centerChoices()} />;
  if (s.kind === "save") return <SaveBook href={href.save} />;
  return <LoginLink href={href.login} />;
}
