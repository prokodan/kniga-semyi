// #1965: страница «Сказки и истории» по ссылке «только читать»: рассказывать и покупать читателю не предлагаем, готовое — открывается.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TalesCards, type LittleCard, type Tale2Card } from "./TalesCards";

const little = (p: Partial<LittleCard> = {}): LittleCard => ({ open: false, ready: false, href: "/extras/tok/little-story", sectionsDone: 1, sectionsTotal: 8, recordHref: "/record/tok", ...p });
const tale2 = (p: Partial<Tale2Card> = {}): Tale2Card => ({ open: false, price: 6900, threshold: null, href: "/extras/tok/tale2", buyHref: "/checkout/tok/plan#tale", shop: true, ...p });
const html = (l: LittleCard, t: Tale2Card, readOnly: boolean) => renderToStaticMarkup(h(TalesCards, { familyName: "Демо", hubHref: "/f/tok", ko: false, little: l, tale2: t, readOnly }));

describe("#1965: «Сказки и истории» для читателя", () => {
  it("закрытые — без «Продолжить рассказ» и без покупки, со спокойной строкой", () => {
    const out = html(little(), tale2(), true);
    expect(out).not.toMatch(/\/record\/|\/checkout\//);
    expect(out).toContain('data-testid="tale-reader-none"');
  });
  it("тот, кто пишет книгу, видит всё как раньше", () => {
    const out = html(little(), tale2(), false);
    expect(out).toContain("/record/tok");
    expect(out).toContain("/checkout/tok/plan#tale");
    expect(out).not.toContain("tale-reader-none");
  });
  it("написанную читатель открывает", () => {
    const out = html(little({ open: true, ready: true }), tale2({ open: true }), true);
    expect(out).toContain('href="/extras/tok/little-story"');
    expect(out).toContain('href="/extras/tok/tale2"');
  });
});
