// А-шапка (#1663, флаг account_nav): что стоит справа в шапке книги — чистая функция под тесты.
//   • вошёл (сессия аккаунта) — кружок с инициалом и меню («Мои книги», «Покупки», «Настройки», «Выйти»);
//   • не вошёл, у книги нет владельца — «Сохранить книгу» (почта → код → владелец, существующий claim /account/claim/<ссылка>);
//   • не вошёл, владелец есть — «Войти» (привязка по ссылке закрыта: «У книги есть владелец», docs/v3/AUTH.md §6);
//   • флаг выключен, вход не настроен, экран интервью, сбой — ничего (шапка как раньше).

export type NavState = { kind: "menu"; initial: string; photo: string | null } | { kind: "save" } | { kind: "login" } | null;

export interface NavInput {
  /** account_nav для этой семьи (окружение / labs) */
  flagOn: boolean;
  /** accounts_v1 и вход настроен (секреты есть) */
  accountsReady: boolean;
  /** экран интервью: рассказчику во время записи шапка с аккаунтом не нужна */
  interview?: boolean;
  /** кто вошёл: инициал уже посчитан (initialOf); null — не вошёл */
  signedIn: { initial: string; photo?: string | null } | null;
  /** у книги есть владелец; null — не удалось узнать */
  hasOwner: boolean | null;
}

export function navState(i: NavInput): NavState {
  if (!i.flagOn || !i.accountsReady || i.interview) return null;
  if (i.signedIn) return { kind: "menu", initial: i.signedIn.initial, photo: i.signedIn.photo ?? null };
  if (i.hasOwner === null) return null; // не знаем — не обещаем ни сохранения, ни входа
  return i.hasOwner ? { kind: "login" } : { kind: "save" };
}

/** Адреса двери: claim — по ссылке, которой открыта книга; «Войти» возвращает на хаб книги. */
export function navHrefs(token: string): { save: string; login: string } {
  return { save: `/account/claim/${token}`, login: `/login?next=${encodeURIComponent(`/f/${token}`)}` };
}

/**
 * А2 (#1665, флаг account_nav): та же дверь на экранах аккаунта (/account, «Покупки», «Настройки», «Безопасность», приглашение,
 * кабинет книги) — в шапке v3 (EntryShellV3). Вошёл — кружок и меню; не вошёл (сессия кончилась) — «Войти» с возвратом сюда.
 * «Сохранить книгу» здесь не бывает: книги в адресе нет. Флаг выключен, вход не настроен — ничего (шапка как раньше).
 */
export function accountPageNav(i: Pick<NavInput, "flagOn" | "accountsReady" | "signedIn">): NavState {
  if (!i.flagOn || !i.accountsReady) return null;
  return i.signedIn ? { kind: "menu", initial: i.signedIn.initial, photo: i.signedIn.photo ?? null } : { kind: "login" };
}

/** «Войти» с экрана аккаунта: next — только свой путь /account… (иначе /account). */
export function accountLoginHref(next: string): string {
  const safe = /^\/account(\/[A-Za-z0-9/_-]*)?$/.test(next) ? next : "/account";
  return `/login?next=${encodeURIComponent(safe)}`;
}
