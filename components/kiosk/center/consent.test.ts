// #1840: на планшете центра согласие читают на языке экрана — раньше текст галочки был русским при любом языке.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { CenterConsent } from "./CenterConsent";

describe("галочка согласия на планшете центра", () => {
  it.each(LOCALES)("%s: слова и ссылка — на языке экрана", (locale) => {
    const html = renderToStaticMarkup(createElement(I18nProvider, { locale, enabled: false } as never, createElement(CenterConsent, { checked: false, onChange: () => {}, from: "/kiosk/session/x" })));
    const text = html.replace(/<[^>]+>/g, "|");
    expect(text).toContain(translate(locale, "cb.rec.yes"));
    expect(text).toContain(translate(locale, "cb.rec.more"));
    if (["ko", "en"].includes(locale)) expect(text).not.toMatch(/[а-яё]/i);
    expect(html).toContain("min-h-16");
  });
});
