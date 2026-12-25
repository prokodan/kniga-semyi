// #1906: старая ссылка семьи — не тупик: «Войти почтой» (новая ссылка в кабинете) и живой адрес «напишите нам», на всех языках.
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT, makeTp } from "@/lib/i18n/translate";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";

const state = { v3: true, login: true, locale: "ru" as Locale };
vi.mock("server-only", () => ({}));
vi.mock("@/app/account/_ui/BookDeleting", () => ({ BookDeleting: () => null }));
vi.mock("@/lib/centers/handover", () => ({ linkHandedOver: async () => false }));
vi.mock("@/lib/db/access", () => ({ familyDeletionByToken: async () => null, familyLinkRevoked: async () => true }));
vi.mock("@/lib/flags/preview", () => ({ designV3: async () => state.v3 }));
vi.mock("@/components/site/gate", () => ({ loginOn: () => state.login }));
vi.mock("@/components/ui/v3/FamilyScreen", () => ({ FamilyScreen: ({ children }: { children: unknown }) => children }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ locale: state.locale, t: makeT(state.locale), tp: makeTp(state.locale) }) }));
import { LinkNotFound } from "./LinkNotFound";

/** Серверный компонент: сначала дожидаемся вложенного экрана, потом рисуем. */
async function screen(): Promise<string> {
  const outer = (await LinkNotFound({ token: "tok" })) as unknown as { type: () => Promise<React.ReactElement> };
  return renderToStaticMarkup(await outer.type());
}

beforeEach(() => Object.assign(state, { v3: true, login: true, locale: "ru" }));

describe("«Эта ссылка устарела» (#1906)", () => {
  it("в новом и прежнем виде, на каждом языке: вход почтой и адрес, на который можно нажать", async () => {
    for (const v3 of [true, false])
      for (const locale of LOCALES) {
        Object.assign(state, { v3, locale });
        const html = await screen();
        expect(html, locale).toContain('data-link="revoked"');
        expect(html, locale).toMatch(new RegExp(`<a[^>]*href="/login"[^>]*>${makeT(locale)("ch.take.login")}</a>`));
        expect(html, locale).toMatch(new RegExp(`<a[^>]*href="mailto:${SUPPORT_EMAIL}"[^>]*min-h-12[^>]*>${SUPPORT_EMAIL}</a>`));
      }
  });

  it("вход выключен — кнопки входа нет, адрес остаётся", async () => {
    state.login = false;
    const html = await screen();
    expect(html).not.toContain("/login");
    expect(html).toContain(`mailto:${SUPPORT_EMAIL}`);
  });
});
