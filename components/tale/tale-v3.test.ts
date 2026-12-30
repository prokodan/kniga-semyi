// #1227 (чат Д4c, флаг design_v3): книжка сказки в виде v3. В каждом состоянии (пишется, закрыта, оформить, форма, готовая
// книжка) без флага и с флагом — одни и те же тексты, кнопки, ссылки и поля в одном порядке; меняются только классы.
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { TaleAccessView, TaleBaseView, TalePageView, TaleView } from "@/lib/tale/types";
import { TaleBackLinks } from "./TaleBase";
import { TaleBook } from "./TaleBook";

const base: TaleBaseView = {
  grandchildren: [{ id: "g1", name: "Алина", checked: true }],
  finale: true,
  elder: "бабушка",
  langs: ["ru", "kk"],
  texts: {},
  fonts: ["little"],
};
const access = (patch: Partial<TaleAccessView>): TaleAccessView => ({
  open: true,
  source: "gift",
  rewritesLeft: 1,
  book: { complete: true, left: 0, leftText: "", sections: [] },
  ...patch,
});
const view = (patch: Partial<TaleView>): TaleView => ({
  kind: "little",
  status: "none",
  title: null,
  childName: null,
  storytellerName: "Бабушка",
  pages: [],
  illustrated: 0,
  storiesReady: 5,
  error: null,
  updatedAt: null,
  ...patch,
});
const page = (image: string | null): TalePageView => ({ text: "Жила-была.", image, imageError: null, fallback: false });
const locked = { open: false, book: { complete: false, left: 2, leftText: "осталось 2 темы", sections: [{ block: "roots", ru: "Корни", left: 2 }] } };

const STATES: [string, TaleView, string?][] = [
  ["пишется", view({ status: "writing", stage: "plot", kind: "tale2" })],
  ["подарок ещё закрыт", view({ access: access(locked) })],
  ["порог «Сказки» не набран", view({ kind: "tale2", threshold: { sections: 3, needSections: 4, stories: 3, needStories: 12, open: false }, access: access({ open: false, source: null }) })],
  ["купить в «Тариф и покупки»", view({ kind: "tale2", access: access({ ...locked, source: null, priceKzt: 6900 }) }), "/checkout/tok/plan#tale"],
  ["купить на странице", view({ kind: "tale2", base, access: access({ ...locked, source: null, priceKzt: 6900 }) })],
  ["мало глав", view({ storiesReady: 0 })],
  ["можно написать", view({ base, access: access({}) })],
  ["не получилось", view({ status: "failed", error: "Сказка не получилась" })],
  ["готовая книжка", view({ status: "ready", title: "Сказка про журавлика", portrait: true, base, access: access({}), pages: [page("data:,a"), page(null)], illustrated: 1 })],
  ["готовая, переписана", view({ status: "ready", title: "Сказка", portrait: true, base, access: access({ rewritesLeft: 0 }), pages: [page("data:,a")], illustrated: 1 })],
  ["готовая «Сказка» с моралью", view({ kind: "tale2", status: "ready", title: "Сказка", portrait: true, moral: "Добро.", cover: page("data:,c"), pages: [page("data:,a")], illustrated: 1, grandchildrenChanged: true })],
];

/** Разметка без классов, стилей и пустых различий: остаётся всё, что видит и может нажать семья. */
const bare = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/\sclass="[^"]*"/g, "");

describe("TaleBook: вид v3 не меняет действия", () => {
  it.each(STATES)("%s", (_name, initial, buyHref) => {
    const render = (v3: boolean) => renderToStaticMarkup(h(TaleBook, { token: "tok", initial, v3, ...(buyHref ? { buyHref, shop: true } : {}) }));
    const [legacy, v3] = [render(false), render(true)];
    expect(bare(v3)).toBe(bare(legacy));
    expect(legacy).not.toMatch(/rounded-card-v3|bg-copper|font-display(?!:)/); // font-display: — это @font-face
    expect(v3).not.toMatch(/\bbg-seal\b|\btext-seal underline\b|\bfont-serif text-(xl|2xl|4xl)\b(?! leading-relaxed)/);
  });

  it("ссылки внизу страницы — те же", () => {
    const render = (v3: boolean) => renderToStaticMarkup(h(TaleBackLinks, { token: "tok", v3 }));
    expect(bare(render(true))).toBe(bare(render(false)));
    expect(render(true)).toContain("underline");
  });
});

describe("внуки из других книг семьи (Р4а, флаг family_names)", () => {
  const html = (initial: TaleView) => renderToStaticMarkup(h(TaleBook, { token: "tok", initial, v3: true }));
  const both: TaleBaseView = { ...base, grandchildren: [...base.grandchildren, { id: "g2", name: "Тимур", checked: true, elsewhere: true }] };

  it("пометка под именами — только когда такие внуки есть", () => {
    expect(html(view({ base, access: access({}) }))).not.toContain("tale-elsewhere");
    expect(html(view({ base: both, access: access({}) }))).toContain('data-testid="tale-elsewhere"');
  });

  it("обложка готовой сказки — имена, для кого она написана, а не нынешний список", () => {
    const ready = view({ status: "ready", title: "Сказка", base: both, access: access({}), cover: page("data:,c"), pages: [page("data:,a")], illustrated: 1 });
    const cover = (v: TaleView) => html(v).split("tale-elsewhere")[0];
    expect(cover(ready)).toMatch(/Алин[^<]*Тимур/); // без сохранённых имён — как раньше, по списку
    expect(cover({ ...ready, dedication: [{ name: "Алина", nameKo: "" }] })).not.toMatch(/Алин[^<]*Тимур/);
  });
});

describe("#1965: ссылка «только читать» — сказку читают, но не пишут", () => {
  const html = (initial: TaleView, readOnly: boolean, buyHref?: string) => renderToStaticMarkup(h(TaleBook, { token: "tok", initial, v3: true, readOnly, ...(buyHref ? { buyHref, shop: true } : {}) }));
  // кнопки «страница назад / вперёд» — чтение, они остаются
  const TURN = /<button[^>]*aria-label="(?:Предыдущая|Следующая) страница"[\s\S]*?<\/button>/g;
  const ACTIONS = /<button|<textarea|<input|\/checkout\//;

  it.each(STATES)("%s: ни одной кнопки, поля и ссылки на оплату", (_name, initial, buyHref) => {
    const langs = initial.base ? { ...initial, base: { ...initial.base, langs: ["ru" as const] } } : initial; // смена языка — чтение, её проверяет ниже
    expect(html(langs, true, buyHref).replace(TURN, "")).not.toMatch(ACTIONS);
  });

  it("ещё не написана — спокойная строка вместо «Написать» и «Купить»", () => {
    expect(html(view({ base, access: access({}) }), true)).toContain('data-testid="tale-reader-none"');
    expect(html(view({ base, access: access({}) }), false)).not.toContain("tale-reader-none");
  });

  it("готова, рисунков нет — текст читается, вместо вечной полосы — «рисунки появятся»", () => {
    const ready = view({ status: "ready", title: "Сказка", base, access: access({}), cover: page(null), pages: [page(null), page(null)] });
    const out = html(ready, true);
    expect(out).toContain("Жила-была.");
    expect(out).toContain('data-testid="tale-reader-drawing"');
    expect(out).not.toMatch(/progressbar|Рисуем/);
  });
});
