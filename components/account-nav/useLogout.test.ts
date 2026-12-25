// #1928: «Выйти» без связи не говорит «вышли»; #1927: у «Войти другой почтой» сначала выход. Нажатия в браузере — e2e/net-seti.family.spec.ts.
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { logout } from "./useLogout";

const answer = (r: () => Promise<unknown>) => vi.stubGlobal("fetch", vi.fn(r));
afterEach(() => vi.unstubAllGlobals());

describe("logout", () => {
  it("вышли — только когда сервер подтвердил", async () => {
    answer(async () => ({ ok: true }));
    expect(await logout()).toBe(true);
    expect(fetch).toHaveBeenCalledWith("/api/auth/logout", expect.objectContaining({ method: "POST" }));
  });
  it("обрыв связи и отказ сервера — не вышли", async () => {
    answer(async () => Promise.reject(new TypeError("Failed to fetch")));
    expect(await logout()).toBe(false);
    answer(async () => ({ ok: false, status: 500 }));
    expect(await logout()).toBe(false);
  });
  it("адрес выхода зовут только отсюда: ответ сервера проверен во всех местах", () => {
    const root = path.resolve(__dirname, "../..");
    for (const f of ["app/account/_ui/LogoutButton.tsx", "components/account-nav/AccountMenu.tsx", "app/account/transfer/[secret]/SwitchAccount.tsx"]) {
      const src = readFileSync(path.join(root, f), "utf8");
      expect(src, f).toContain("useLogout(");
      expect(src, f).not.toContain("/api/auth/logout");
    }
  });
});
