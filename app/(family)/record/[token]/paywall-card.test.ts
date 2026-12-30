// #1677 (решение Данила 21.12): стена оплаты внутри экрана записи — на языке интерфейса (платит тот, кто завёл книгу), остальные
// экраны рассказчика — на языке рассказа. Проверяем обёртку языка, все тексты карточки (с версиями книги и без) и то, что
// RecordFlow показывает только эту карточку, а прежняя разметка (без payIn) не изменилась.
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { editionCards } from "@/components/edition/edition-view";
import { I18nProvider } from "@/lib/i18n/client";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { phrase } from "@/lib/interview/phrases";
import { PAYWALL } from "@/lib/interview/spine";
import { OwnerPaysWall, PaywallCard, type OwnerPaysInfo } from "./PaywallCard";
import { StoryLocale } from "./StoryLocale";

vi.mock("server-only", () => ({}));

const CARDS = editionCards({ current: null, printPaid: false, prices: { short: 1000, standard: 2000, full: 3000 } });
const plain = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();

/** Страница на языке ui, экран записи — на story, стена — как в RecordFlow (payIn.locale или null). */
function wall(ui: Locale, story: Locale | null, pay: Locale | null, o: { v3?: boolean; cards?: boolean } = {}): string {
  const card = h(PaywallCard, { token: "tok", text: phrase("paywall:locked", pay ?? story ?? ui), v3: o.v3 ?? true, ...(o.cards === false ? {} : { cards: CARDS }) });
  const screen = h(StoryLocale, { locale: story, children: h(StoryLocale, { locale: pay, children: card }) });
  return renderToStaticMarkup(h(I18nProvider, { locale: ui, enabled: true, children: screen }));
}

describe("#1677: стена оплаты — на языке интерфейса", () => {
  for (const v3 of [true, false]) {
    it(`рассказ tr, интерфейс любой — вся стена на языке интерфейса (${v3 ? "v3" : "прежний вид"})`, () => {
      for (const ui of LOCALES) {
        const html = wall(ui, "tr", ui, { v3 });
        expect(html, ui).toBe(wall(ui, null, null, { v3 }));
        const t = makeT(ui);
        for (const k of ["record.paywall.title", "record.chooseBook", "record.paywall.see", "record.paywall.note", "ed.wall.title", "ed.wall.lead"] as const) expect(plain(html), `${ui} ${k}`).toContain(t(k));
        if (ui !== "tr") expect(plain(html), ui).not.toMatch(/Kökler|Kitap/);
      }
    });
  }

  it("payIn не задан (флаг выключен) — язык экрана вокруг, как было", () => {
    expect(plain(wall("en", null, null))).toContain(makeT("en")("record.paywall.title"));
    expect(plain(wall("ru", "tr", null))).toContain(makeT("tr")("record.paywall.title"));
  });

  it("ссылки: оплата с возвратом к записи, версии — со своим тарифом, глава; без карточек версий — главная кнопка", () => {
    for (const v3 of [true, false]) {
      const html = wall("ru", "tr", "ru", { v3 });
      expect(html).toContain('href="/checkout/tok?from=record"');
      expect(html).toContain('href="/f/tok"');
      expect([...html.matchAll(/from=record&amp;plan=/g)]).toHaveLength(3);
      const bare = wall("ru", "tr", "ru", { v3, cards: false });
      expect(bare).not.toContain('data-testid="edition-wall"');
      expect(bare).toContain('href="/checkout/tok?from=record"');
    }
  });

  it("текст стены по-русски — тот же, что у движка", () => expect(phrase("paywall:locked", "ru")).toBe(PAYWALL.locked));

  it("RecordFlow: обе ветки показывают одну стену в языке payIn; своих подписей оплаты у экрана записи больше нет", () => {
    const src = readFileSync("app/(family)/record/[token]/RecordFlow.tsx", "utf8");
    expect(src).toMatch(/<StoryLocale locale=\{props\.payIn\?\.locale \?\? null\}>\s*<PaywallCard/);
    expect([...src.matchAll(/\{phase === "paywall" && wall\}/g)]).toHaveLength(2);
    expect(src).not.toMatch(/tr\("record\.paywall\./);
  });
});

describe("#1897: у книги есть владелец — рассказчику не предлагают платить", () => {
  const ownerWall = (ui: Locale, story: Locale | null, v3: boolean, info: OwnerPaysInfo) =>
    renderToStaticMarkup(
      h(I18nProvider, {
        locale: ui,
        enabled: true,
        // версии и payIn переданы нарочно: владелец важнее
        children: h(OwnerPaysWall, { info, children: h(StoryLocale, { locale: story, children: h(PaywallCard, { token: "tok", text: "—", v3, cards: CARDS }) }) }),
      }),
    );

  for (const v3 of [true, false]) {
    it(`ни цен, ни версий, ни «Выбрать книгу»; на языке рассказчика (${v3 ? "v3" : "прежний вид"})`, () => {
      for (const story of LOCALES) {
        const html = ownerWall("ru", story, v3, { masked: "d•••@g•••.com", shareTitle: "Т" });
        const t = makeT(story);
        expect(html, story).not.toMatch(/₸|edition-wall|plan=/);
        expect(html, story).not.toContain('href="/checkout/');
        for (const k of ["record.chooseBook", "record.paywall.note", "ed.wall.title"] as const) expect(plain(html), `${story} ${k}`).not.toContain(t(k));
        for (const k of ["record.paywall.title", "record.paywall.thanks", "record.paywall.see", "owner.login", "share.send"] as const) expect(plain(html), `${story} ${k}`).toContain(t(k));
        expect(plain(html), story).toContain(plain(t("owner.pays", { masked: " — d•••@g•••.com" })));
        expect(html).toContain('href="/f/tok"');
        expect(html).toContain(`href="/login?next=${encodeURIComponent("/checkout/tok?from=record")}"`);
      }
    });
  }

  it("П1 (флаг narrator_link): «на сегодня всё» и кнопка сразу к главе; без флага — ни строки, ни прямой ссылки", () => {
    for (const v3 of [true, false]) {
      for (const story of LOCALES) {
        const t = makeT(story);
        const on = ownerWall("ru", story, v3, { masked: null, shareTitle: null, finish: true });
        expect(plain(on), story).toContain(plain(t("record.paywall.today")));
        expect(on).toContain('href="/f/tok/chapter/roots"');
        expect(on).not.toContain('href="/f/tok"');
        expect(on, story).not.toMatch(/₸|edition-wall|plan=/);
        const off = ownerWall("ru", story, v3, { masked: null, shareTitle: null });
        expect(off).not.toContain("paywall-today");
        expect(off).not.toContain("/chapter/roots");
      }
    }
  });

  it("П1: рассказчику книги с владельцем — без промежуточного экрана главы и без «Выбрать книгу» над вопросом (обе ветки вида)", () => {
    const src = readFileSync("app/(family)/record/[token]/RecordFlow.tsx", "utf8");
    expect(src).toMatch(/unit && finishHere && r\.type === "blockDone" && r\.paywall\) return applyNow/);
    expect([...src.matchAll(/current\.offer && !finishHere && /g)]).toHaveLength(2);
    expect([...src.matchAll(/current\.offer && /g)]).toHaveLength(2);
  });

  it("владельцу уже пишет письмо «Корни готовы» — «Отправить семье» нет; почта неизвестна — без тире", () => {
    const html = ownerWall("ru", null, true, { masked: null, shareTitle: null });
    expect(html).not.toContain("paywall-share");
    expect(plain(html)).toContain(makeT("ru")("owner.pays", { masked: "" }));
  });
});
