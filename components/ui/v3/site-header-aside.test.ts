// #1903: «Тариф и покупки» на телефоне: выбор языка рядом с «Сохранить книгу» сжимал «Книга семьи» до чёрточки.
// Когда справа «Сохранить книгу» (data-save), на телефоне язык — своей строкой ниже; с кружком аккаунта и шире 640 px — в ряд, как было.
import { createElement, type ComponentProps, type FC } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES } from "@/lib/i18n/locales";
import { SiteHeaderV3 } from "./SiteHeaderV3";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));

const Provider = I18nProvider as unknown as FC<Omit<ComponentProps<typeof I18nProvider>, "children">>;
const header = (p: Partial<ComponentProps<typeof SiteHeaderV3>>) =>
  renderToStaticMarkup(createElement(Provider, { locale: "ru", enabled: true, choices: LOCALES, live: true }, createElement(SiteHeaderV3, { variant: "family", ...p })));
/** Классы обёртки, в которой стоит переключатель языка */
const around = (html: string) => /<div class="([^"]*)"><div class="[^"]*" data-locale-live/.exec(html)?.[1] ?? "";

describe("шапка семьи: язык и кнопка кабинета на телефоне", () => {
  it("«Сохранить книгу» справа — язык отдельной строкой только на телефоне", () => {
    const html = header({ aside: createElement("a", { href: "/x" }, "Сохранить книгу") });
    expect(around(html).split(" ")).toEqual(expect.arrayContaining(["max-sm:group-has-data-save/hdr:order-last", "max-sm:group-has-data-save/hdr:w-full"]));
    expect(html).toContain("group/hdr justify-between max-sm:has-data-save:flex-wrap");
  });
  it("кнопки справа нет или языка нет — шапка прежняя", () => {
    expect(header({})).not.toContain("order-last");
    const noLang = header({ locale: false, aside: createElement("a", { href: "/x" }, "Сохранить книгу") });
    expect(noLang).not.toContain("flex-wrap");
    expect(noLang).not.toContain("data-locale-live");
  });
});
