// Д1a (#1196, флаг design_v3): корневая оболочка. Без флага разметка — та же, что до v3 (снимок прежнего layout);
// с флагом — только атрибут data-design="v3" на <html>. Иконки и manifest — только при флаге.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/locales";
import { designAttrs, designMetadata } from "./design";
import { RootHtml } from "./RootHtml";

const PUBLIC = join(__dirname, "../../public");

/** Кусок главной — содержимое страницы не меняется, проверяем оболочку вокруг него. */
const home = () =>
  h("main", { "data-testid": "home" }, h("h1", null, "Книга семьи"), h("a", { href: "/start", "data-testid": "home-start" }, "Создать книгу семьи"));

const SNAPSHOT =
  '<html lang="ru"><body class="min-h-dvh"><main data-testid="home"><h1>Книга семьи</h1>' +
  '<a href="/start" data-testid="home-start">Создать книгу семьи</a></main></body></html>';

// React может сам вставить пустой <head> (как в app/global-error.test.ts) — на сравнение оболочки это не влияет
const render = (v3: boolean, locale: Locale = "ru", i18n = false, reportErrors = false) =>
  renderToStaticMarkup(h(RootHtml, { locale, i18n, reportErrors, v3 }, home())).replace("<head></head>", "");

describe("RootHtml: флаг design_v3 (Д1a)", () => {
  it("без флага — разметка главной как до v3 (снимок)", () => {
    expect(render(false)).toBe(SNAPSHOT);
  });

  it("без флага — та же оболочка при любом языке и флагах i18n / ошибок (I18nProvider и ловушки ошибок разметки не дают)", () => {
    for (const [locale, i18n, reportErrors] of [
      ["en", true, true],
      ["kk", true, false],
      ["ko", false, true],
    ] as const) {
      expect(render(false, locale, i18n, reportErrors)).toBe(SNAPSHOT.replace('lang="ru"', `lang="${locale}"`));
    }
  });

  it("с флагом — только data-design=\"v3\" на <html>, остальное то же", () => {
    const on = render(true);
    expect(on.startsWith('<html lang="ru" data-design="v3"><body class="min-h-dvh">')).toBe(true);
    expect(on.replace(' data-design="v3"', "")).toBe(SNAPSHOT);
    expect(designAttrs(true)).toEqual({ "data-design": "v3" });
    expect(designAttrs(false)).toEqual({});
  });
});

describe("иконки и manifest (Д1a)", () => {
  it("без флага — ничего (в <head> ни favicon, ни manifest — как было)", () => {
    expect(designMetadata(false)).toEqual({});
  });

  it("с флагом — favicon 16…192, apple-touch-icon 180, manifest; все файлы есть в public/brand", () => {
    const m = designMetadata(true);
    expect(m.manifest).toBe("/brand/site.webmanifest");
    const icons = m.icons as unknown as { icon: { url: string }[]; apple: { url: string; sizes: string }[] };
    expect(icons.apple).toEqual([{ url: "/brand/favicon-180.png", sizes: "180x180", type: "image/png" }]);
    const urls = [...icons.icon.map((i) => i.url), ...icons.apple.map((i) => i.url), m.manifest as string];
    for (const u of urls) expect(existsSync(join(PUBLIC, u)), u).toBe(true);
  });

  it("manifest: иконки есть, без start_url и scope — «на экран Домой» сохраняет адрес страницы (ссылка семьи с токеном)", () => {
    const man = JSON.parse(readFileSync(join(PUBLIC, "brand/site.webmanifest"), "utf8")) as Record<string, unknown>;
    expect(man.start_url).toBeUndefined();
    expect(man.scope).toBeUndefined();
    expect(man.display).toBe("browser");
    for (const i of man.icons as { src: string }[]) expect(existsSync(join(PUBLIC, i.src)), i.src).toBe(true);
  });
});
