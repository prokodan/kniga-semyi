// Д4d (флаг design_v3): переключатель берёт языки из реестра — только с интерфейсом (ui ≥ beta). Без флага — все, как было.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { layerStatus } from "@/lib/i18n/languages";
import { LOCALES, READY_LOCALES, type Locale } from "@/lib/i18n/locales";
import { LocaleSwitcher } from "./LocaleSwitcher";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
vi.mock("@/lib/i18n/actions", () => ({ setLocaleAction: async () => ({ ok: true }) }));

const render = (locale: Locale, choices?: readonly Locale[], live = false) =>
  renderToStaticMarkup(h(I18nProvider, { locale, enabled: true, choices, live, children: h(LocaleSwitcher) }));
const options = (html: string) => [...html.matchAll(/<option value="([a-z]+)"/g)].map((m) => m[1]);
const selected = (html: string) => /<option value="([a-z]+)"[^>]* selected=""/.exec(html)?.[1];

describe("LocaleSwitcher: языки из реестра", () => {
  it("готовые — те, у кого слой ui не off; Л1b: ru, en, kk, ko, uk; ТР1: + tr (в переключателе — с флагом lang_tr)", () => {
    expect(READY_LOCALES).toEqual(LOCALES.filter((l) => layerStatus(l, "ui") !== "off"));
    expect(READY_LOCALES).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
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
    expect(options(render("uk", READY_LOCALES))).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    // ТР1: сервер передаёт список без tr, когда lang_tr выключен (localeChoices)
    expect(options(render("uk", READY_LOCALES.filter((l) => l !== "tr")))).toEqual(["ru", "en", "kk", "ko", "uk"]);
    expect(selected(render("uk", READY_LOCALES))).toBe("uk");
    expect(selected(render("kk", ["ru", "en"]))).toBe("ru");
  });
});

// Л1d (флаг lang_live, вместе с design_v3): «Язык сайта» — кнопка и лист вместо выпадающего списка
describe("LocaleSwitcher: лист «Язык сайта» (lang_live)", () => {
  it("вместо select — кнопка с языком и лист с теми же готовыми языками, подпись из макета", () => {
    const html = render("ru", READY_LOCALES, true);
    expect(html).not.toContain("<select");
    expect(html).toContain('data-testid="locale-switcher"');
    expect(html).toContain("Язык сайта: Русский");
    expect(html).toContain("Меняется сразу на этом устройстве. На книгу и голос вопросов не влияет.");
    for (const l of READY_LOCALES) expect(html).toContain(`data-testid="sheet-site-lang-list-${l}"`);
    for (const name of ["Русский", "English", "Қазақша", "한국어", "Українська"]) expect(html).toContain(name);
    expect(html).toMatch(/<input[^>]*checked=""[^>]*value="ru"/);
  });

  it("подписи и язык кнопки — на языке интерфейса; язык не из списка показывается как русский", () => {
    expect(render("en", READY_LOCALES, true)).toContain("Site language: English");
    expect(render("kk", ["ru", "en"], true)).toContain("Сайт тілі: Русский"); // Л2f: kk переведён (#1298); языка нет в списке — название «Русский»
  });

  it("флаг выключен — выпадающий список, как раньше", () => {
    const html = render("ru", READY_LOCALES);
    expect(html).toContain("<select");
    expect(html).not.toContain("sheet-site-lang");
  });

  it("локаль выключена совсем (i18n_v1) — ничего не рисуем, даже с lang_live", () => {
    const off = renderToStaticMarkup(h(I18nProvider, { locale: "ru", enabled: false, live: true, children: h(LocaleSwitcher) }));
    expect(off).toBe("");
  });
});
