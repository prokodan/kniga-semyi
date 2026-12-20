// А2 (#1665, флаг account_nav): дверь в аккаунт на экранах /account/* — что справа в шапке и куда ведёт «Войти».
import { describe, expect, it } from "vitest";
import { accountLoginHref, accountPageNav } from "./nav";

describe("accountPageNav — шапка экранов аккаунта", () => {
  const base = { flagOn: true, accountsReady: true, signedIn: null } as const;
  it("флаг выключен или вход не настроен — ничего (шапка как раньше)", () => {
    expect(accountPageNav({ ...base, flagOn: false, signedIn: { initial: "А" } })).toBeNull();
    expect(accountPageNav({ ...base, accountsReady: false })).toBeNull();
  });
  it("вошёл — кружок и меню; не вошёл — «Войти» (не «Сохранить книгу»: книги в адресе нет)", () => {
    expect(accountPageNav({ ...base, signedIn: { initial: "Д" } })).toEqual({ kind: "menu", initial: "Д", photo: null });
    expect(accountPageNav(base)).toEqual({ kind: "login" });
  });
  it("«Войти» возвращает только на свой экран /account…", () => {
    expect(accountLoginHref("/account/orders")).toBe("/login?next=%2Faccount%2Forders");
    expect(accountLoginHref("/account/books/0b6f3c2e-1111-4111-8111-111111111111")).toBe("/login?next=%2Faccount%2Fbooks%2F0b6f3c2e-1111-4111-8111-111111111111");
    expect(accountLoginHref("https://evil.example/account")).toBe("/login?next=%2Faccount");
    expect(accountLoginHref("//evil.example")).toBe("/login?next=%2Faccount");
  });
});
