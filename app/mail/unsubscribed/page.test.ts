// #1933: страница после «Отписаться» — на языке человека и ведёт туда, где напоминания включают обратно.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT, makeTp } from "@/lib/i18n/translate";

const state = { nav: true, locale: "ru" as Locale };
vi.mock("server-only", () => ({}));
vi.mock("@/lib/flags", () => ({ flag: (id: string) => id === "account_nav" && state.nav }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ locale: state.locale, t: makeT(state.locale), tp: makeTp(state.locale) }) }));
import UnsubscribedPage from "./page";

const screen = async (err?: string) => renderToStaticMarkup(await UnsubscribedPage({ searchParams: Promise.resolve({ err }) }));

describe("«Напоминания отключены» (#1933)", () => {
  it("русский текст — только на русском; заголовок у каждого случая свой", async () => {
    for (const locale of LOCALES) {
      Object.assign(state, { nav: true, locale });
      const pages = [await screen(), await screen("expired"), await screen("bad")];
      expect(new Set(pages.map((p) => /<h1[^>]*>([^<]+)</.exec(p)?.[1])).size, locale).toBe(3);
      if (locale !== "ru") for (const p of pages) expect(p, locale).not.toMatch(/Напоминания отключены|Ссылка устарела|Ссылка не сработала|Открыть/);
    }
  });

  it("новое меню — в «Настройки», где стоят напоминания; прежнее — в кабинет", async () => {
    Object.assign(state, { nav: true, locale: "ru" });
    for (const err of [undefined, "expired"]) {
      const html = await screen(err);
      expect(html).toContain('href="/account/settings"');
      expect(html).toContain("Настройки → Напоминания о книге");
    }
    state.nav = false;
    const old = await screen("expired");
    expect(old).toContain('href="/account"');
    expect(old).toContain("«Напоминания о книге»");
    expect(old).not.toContain("Настройки");
  });
});
