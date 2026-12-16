// Д4d (флаг design_v3): переключатель берёт языки из реестра — только с интерфейсом (ui ≥ beta). Без флага — все, как было.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { layerStatus } from "@/lib/i18n/languages";
import { LOCALES, READY_LOCALES, type Locale } from "@/lib/i18n/locales";
import { LocaleSwitcher } from "./LocaleSwitcher";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/lib/i18n/actions", () => ({ setLocaleAction: async () => {} }));

const render = (locale: Locale, choices?: readonly Locale[]) =>
  renderToStaticMarkup(h(I18nProvider, { locale, enabled: true, choices, children: h(LocaleSwitcher) }));
const options = (html: string) => [...html.matchAll(/<option value="([a-z]+)"/g)].map((m) => m[1]);
const selected = (html: string) => /<option value="([a-z]+)"[^>]* selected=""/.exec(html)?.[1];

describe("LocaleSwitcher: языки из реестра", () => {
  it("готовые — те, у кого слой ui не off; Л1b: все пять — ru, en, kk, ko, uk", () => {
    expect(READY_LOCALES).toEqual(LOCALES.filter((l) => layerStatus(l, "ui") !== "off"));
    expect(READY_LOCALES).toEqual(["ru", "en", "kk", "ko", "uk"]);
  });

  it("Л1b: подписи — на самих языках", () => {
    const html = render("ru", READY_LOCALES);
    for (const name of ["Русский", "English", "Қазақша", "한국어", "Українська"]) expect(html).toContain(name);
  });

  it("без списка (флаг выключен) — все языки cookie, как раньше", () => {
    expect(options(render("ru"))).toEqual([...LOCALES]);
    expect(selected(render("kk"))).toBe("kk");
  });

  it("с флагом — только готовые; выбранный раньше язык не из списка показывается как русский", () => {
    expect(options(render("uk", READY_LOCALES))).toEqual(["ru", "en", "kk", "ko", "uk"]);
    expect(selected(render("uk", READY_LOCALES))).toBe("uk");
    expect(selected(render("kk", ["ru", "en"]))).toBe("ru");
  });
});
