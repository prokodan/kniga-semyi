// #1275 (Л2f): подпись у логотипа в шапке v3 — из словаря (brand), а не картинкой с русскими буквами. ru — прежний знак.
import { createElement, type ComponentProps, type FC } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { SiteHeaderV3 } from "./SiteHeaderV3";

// children передаём аргументом createElement (правило react/no-children-prop), поэтому тип провайдера — без children
const Provider = I18nProvider as unknown as FC<Omit<ComponentProps<typeof I18nProvider>, "children">>;

function header(locale: Locale, variant: "site" | "family"): string {
  return renderToStaticMarkup(
    createElement(Provider, { locale, enabled: true, choices: LOCALES, live: false }, createElement(SiteHeaderV3, { variant, locale: false })),
  );
}

describe("шапка v3: подпись у логотипа", () => {
  for (const variant of ["site", "family"] as const) {
    it(`${variant}: ru — знак-картинка, остальные языки — «brand» из словаря`, () => {
      expect(header("ru", variant)).toContain("kniga-semyi-wordmark");
      expect(header("ru", variant)).not.toContain('data-testid="brand-text"');
      for (const l of LOCALES.filter((x) => x !== "ru")) {
        const html = header(l, variant);
        expect(html, l).toMatch(new RegExp(`data-testid="brand-text"[^>]*>${makeT(l)("brand")}</span>`));
        expect(html, l).not.toContain("kniga-semyi-wordmark");
        expect(html, l).not.toContain("Книга семьи");
      }
    });
  }
});
