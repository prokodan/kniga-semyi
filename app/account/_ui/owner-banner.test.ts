// #2086: «У книги появился владелец… Напишите нам» — рядом адрес, на который можно нажать, на всех языках и в обоих видах.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { SUPPORT_EMAIL } from "@/lib/mail/layout";

const state = { v3: true, locale: "ru" as Locale };
vi.mock("server-only", () => ({}));
vi.mock("@/lib/flags/preview", () => ({ designV3: async () => state.v3 }));
vi.mock("@/lib/i18n/server", () => ({ getT: async () => ({ locale: state.locale, t: makeT(state.locale) }) }));
vi.mock("@/lib/auth/server", () => ({
  accountsOn: () => true,
  authService: () => ({ ok: true, service: { ownerNotice: async () => ({ hasOwner: true, claimedAt: new Date().toISOString(), masked: "o•••@e•••.test" }) } }),
  currentAccount: async () => null,
}));
import { OwnerBanner } from "./OwnerBanner";

describe("Полоска «У книги появился владелец» (#2086)", () => {
  it("на каждом языке, в новом и прежнем виде: текст и адрес поддержки ссылкой", async () => {
    for (const v3 of [true, false])
      for (const locale of LOCALES) {
        Object.assign(state, { v3, locale });
        const html = renderToStaticMarkup((await OwnerBanner({ familyId: "f", token: "tok" }))!);
        expect(html, locale).toContain("o•••@e•••.test");
        expect(html, locale).toMatch(new RegExp(`<a[^>]*href="mailto:${SUPPORT_EMAIL}"[^>]*min-h-12[^>]*>${SUPPORT_EMAIL}</a>`));
      }
  });
});
