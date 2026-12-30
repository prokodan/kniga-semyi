// П1 (#2064, флаг narrator_link): две подписанные ссылки — рассказчику сразу к вопросам, родным на книгу; без флага — как было.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { ShareLink, sharePath } from "./ShareLink";

const html = (narrator: boolean | undefined, locale: Locale = "ru") => renderToStaticMarkup(h(I18nProvider, { locale, enabled: true, children: h(ShareLink, { token: "tok", title: "Книга", narrator }) }));

describe("ShareLink", () => {
  it("адреса: рассказчику — запись, родным — книга", () => {
    expect(sharePath("tok", "narrator")).toBe("/record/tok");
    expect(sharePath("tok", "family")).toBe("/f/tok");
    expect(sharePath("tok")).toBe("/f/tok");
  });

  it("флаг выключен — одна ссылка «Отправить семье», как раньше", () => {
    const off = html(undefined);
    expect(off).toBe(html(false));
    expect(off).toContain("Отправить семье");
    expect(off).not.toContain("share-two");
  });

  it("флаг включён — «Рассказчику» первой, «Родным» второй, у каждой свой адрес; на всех языках", () => {
    for (const l of LOCALES) {
      const on = html(true, l);
      const t = makeT(l);
      expect(on.indexOf('data-path="/record/tok"'), l).toBeGreaterThan(0);
      expect(on.indexOf('data-path="/f/tok"'), l).toBeGreaterThan(on.indexOf('data-path="/record/tok"'));
      for (const k of ["share.narrator", "share.narrator.send", "share.family", "share.family.send"] as const) expect(on, `${l} ${k}`).toContain(t(k));
      expect(on.match(/<button/g)).toHaveLength(4);
      expect(on.match(/min-h-12/g)).toHaveLength(4);
    }
  });
});
