// #2143: «Поддержка меняет почту аккаунта» в кабинете — на шести языках и в обоих видах; остановить можно только свою заявку.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import type { CancelState } from "@/lib/staff/email-change";

const box = {
  v3: true,
  locale: "ru" as Locale,
  accounts: true,
  me: { accountId: "acc-1" } as { accountId: string } | null,
  open: { id: "change-1", notBefore: "2026-12-27T06:00:00Z" } as { id: string; notBefore: string } | null | Error,
  result: "stopped" as CancelState | Error,
  calls: [] as unknown[],
};
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  useRouter: () => ({}),
}));
vi.mock("@/lib/flags/preview", () => ({ designV3: async () => box.v3 }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ locale: box.locale, t: makeT(box.locale) }) }));
vi.mock("@/lib/auth/server", () => ({ accountsOn: () => box.accounts, currentAccount: async () => box.me }));
vi.mock("@/lib/account/books", () => ({ accountBookList: async () => null }));
vi.mock("@/lib/centers/members", () => ({ centerChoices: async () => [] }));
vi.mock("@/lib/db/cabinet", () => ({ lifecycleStore: () => null }));
// форма рисуется настоящей; её подписи «Подождите…» здесь не нужны
vi.mock("@/lib/i18n/client", () => ({ useT: () => ({ locale: box.locale, t: makeT(box.locale) }) }));
vi.mock("@/lib/staff/email-change-server", () => ({
  emailChange: () => ({
    openFor: async (accountId: string) => {
      box.calls.push(["openFor", accountId]);
      if (box.open instanceof Error) throw box.open;
      return box.open;
    },
    cancelByOwner: async (i: unknown) => {
      box.calls.push(["cancel", i]);
      if (box.result instanceof Error) throw box.result;
      return box.result;
    },
  }),
}));
import { stopSupportEmailAction } from "@/app/account/actions";
import { SupportEmailNotice } from "./SupportEmailNotice";

const show = async (done?: string) => {
  const el = await SupportEmailNotice({ accountId: "acc-1", back: "security", done });
  return el ? renderToStaticMarkup(el) : null;
};
const press = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return stopSupportEmailAction(f).then(() => "ok", (e: Error) => e.message); // prettier-ignore
};

describe("смена почты через поддержку в кабинете (#2143)", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    Object.assign(box, { v3: true, locale: "ru", accounts: true, me: { accountId: "acc-1" }, open: { id: "change-1", notBefore: "2026-12-27T06:00:00Z" }, result: "stopped", calls: [] });
  });

  it("заявка открыта — строка и кнопка на каждом языке, в новом и прежнем виде", async () => {
    for (const v3 of [true, false])
      for (const locale of LOCALES) {
        Object.assign(box, { v3, locale });
        const html = (await show())!;
        const t = makeT(locale);
        expect(html, locale).toContain('data-testid="support-email-stop"');
        expect(html, locale).toContain('value="change-1"');
        expect(html, locale).toContain(t("at.sem.cab.title"));
        if (locale !== "ru") expect(t("at.sem.cab.title"), locale).not.toBe(makeT("ru")("at.sem.cab.title"));
      }
  });

  it("заявки нет или база не ответила — ничего; после нажатия — итог", async () => {
    box.open = null;
    expect(await show()).toBeNull();
    expect(await show("err")).toBeNull();
    expect(await show("stopped")).toContain("Смена остановлена");
    expect(await show("applied")).toContain("Почта уже сменилась");
    box.open = new Error("db");
    expect(await show()).toBeNull();
  });

  it("аккаунт — из сессии, а не из формы; итог ведёт назад на ту же страницу", async () => {
    expect(await press({ id: "change-1", back: "security", accountId: "acc-2" })).toBe("to:/account/security?sem=stopped");
    expect(box.calls).toEqual([["cancel", { accountId: "acc-1", id: "change-1" }]]);
    box.result = "applied";
    expect(await press({ id: "change-1", back: "https://evil.example" })).toBe("to:/account?sem=applied");
    box.result = new Error("db");
    expect(await press({ id: "change-1" })).toBe("to:/account?sem=err");
  });

  it("без входа и при выключенных аккаунтах ничего не останавливается", async () => {
    box.me = null;
    expect(await press({ id: "change-1", back: "security" })).toBe("to:/login?next=%2Faccount%2Fsecurity");
    box.accounts = false;
    expect(await press({ id: "change-1" })).toBe("to:/account");
    expect(box.calls).toEqual([]);
  });
});
