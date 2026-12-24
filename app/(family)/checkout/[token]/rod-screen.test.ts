// Р6б (docs/v3/ROD.md §11): что видно на экране оплаты. Без Рода разметка формы — прежняя до знака; со скидкой, зачётом и ожиданием —
// нужные слова на всех языках каталога и та же сумма, что у quote().
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined, refresh: () => undefined, replace: () => undefined }) }));
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { CREDIT_CONFIRM_MS, ROD_LIMIT } from "@/lib/payments/rod/rules";
import type { RodView } from "@/lib/payments/rod/view";
import { plansFrom } from "@/lib/payments/server";
import { CheckoutForm } from "./CheckoutForm";
import { RodCreditLine, RodNote } from "./RodNote";

const book = defaultPriceBook();
const view = (o: Partial<RodView>): RodView => ({ rod: null, credit: null, waiting: null, note: null, heldBy: null, ...o });
const DATE = "2027-01-06T10:00:00.000Z";
const flat = (html: string) => html.replace(/<[^>]+>/g, "|").replace(/\s/g, " ");
const form = (rod: RodView | null | undefined, o: { plan?: string; v3?: boolean; owned?: boolean } = {}) =>
  renderToStaticMarkup(
    createElement(CheckoutForm, {
      token: "tok",
      plans: plansFrom(book),
      extras: [],
      v3: o.v3,
      initialPlan: o.plan ?? "digital-2",
      v2: { priceBook: book, paidBooks: 0, ownedBooks: o.owned ? [{ sku: "book.digital.standard", paidKzt: 14_900, book: null }] : [] },
      ...(rod === undefined ? {} : { rod }),
    }),
  );
const total = (html: string) => Number(/data-testid="checkout-total"[^>]*>([^<]+)</.exec(html)![1]!.replace(/\D/g, ""));

describe("форма оплаты", () => {
  it("Рода нет или скидки не положено — разметка та же, в старом виде и в v3", () => {
    for (const v3 of [false, true]) {
      const before = form(undefined, { v3 });
      expect(form(null, { v3 })).toBe(before);
      expect(form(view({}), { v3 })).toBe(before);
      expect(before).not.toContain("Род");
      expect(total(before)).toBe(14_900);
    }
  });

  it("скидка: строка «Книга Рода −2 980 ₸» и итог 11 920 ₸; ждём подтверждения — итог полный", () => {
    const html = form(view({ rod: { pct: 20 } }), { v3: true });
    expect(total(html)).toBe(11_920);
    expect(flat(html)).toMatch(/Книга Рода\|+−2 980 ₸/);
    expect(total(form(view({ waiting: 20 }), { v3: true }))).toBe(14_900);
  });

  it("печать после цифры с зачётом Рода: уплаченное и зачёт — двумя строками, вместе дают итог", () => {
    const html = form(view({ credit: { kzt: 2_980 } }), { plan: "print-1", owned: true, v3: true });
    expect(total(html)).toBe(39_900 - 14_900 - 2_980);
    expect(flat(html)).toContain("−14 900 ₸");
    expect(flat(html)).toMatch(/Зачёт Рода\|+−2 980 ₸/);
  });
});

describe("слова о Роде на всех языках", () => {
  const states: [string, RodView][] = [
    ["on", view({ rod: { pct: 20 } })],
    ["waiting", view({ waiting: 20 })],
    ["pending", view({ note: { kind: "pending", kzt: 2_980, date: DATE } })],
    ["active", view({ credit: { kzt: 2_980 }, note: { kind: "active", kzt: 2_980, date: DATE } })],
    ["frozen", view({ note: { kind: "frozen", kzt: 2_980, date: null } })],
    ["busy", view({ note: { kind: "busy", kzt: 2_980, date: null } })],
  ];
  it.each(LOCALES)("%s: у каждого состояния свой текст, без пустых подстановок и ключей", (locale) => {
    const t = makeT(locale);
    const seen = states.map(([state, rod]) => {
      const html = renderToStaticMarkup(createElement(RodNote, { rod, t, locale, v3: true }));
      expect(html, state).toContain(`data-state="${state}"`);
      expect(html, state).not.toMatch(/[{}]|pay\.rod|undefined|Invalid/);
      expect(flat(html), state).toMatch(state === "on" || state === "waiting" ? /20/ : /2.980/);
      return flat(html);
    });
    expect(new Set(seen).size).toBe(states.length);
    expect(renderToStaticMarkup(createElement(RodCreditLine, { creditKzt: 2_900, kzt: 0, t }))).toContain(t("pay.rod.free"));
  });

  it.each(LOCALES)("%s: зачёт за оплату до подтверждения обещаем с обоими условиями — срок и сколько семей в год", (locale) => {
    const html = flat(renderToStaticMarkup(createElement(RodNote, { rod: view({ waiting: 20 }), t: makeT(locale), locale, v3: true })));
    for (const n of [CREDIT_CONFIRM_MS / 86_400_000, ROD_LIMIT]) expect(html).toMatch(new RegExp(`(?<!\\d)${n}(?!\\d)`));
  });

  it("нечего сказать — пусто; на экране допа о скидке на книгу не говорим; дата — по Алматы", () => {
    const t = makeT("ru");
    const note = (rod: RodView | null, only?: "credit") => renderToStaticMarkup(createElement(RodNote, { rod, t, locale: "ru", v3: true, only }));
    expect([note(null), note(view({})), note(view({ rod: { pct: 20 } }), "credit"), note(view({ waiting: 20 }), "credit")]).toEqual(["", "", "", ""]);
    expect(renderToStaticMarkup(createElement(RodCreditLine, { creditKzt: 0, kzt: 4_900, t }))).toBe("");
    expect(flat(note(view({ note: { kind: "active", kzt: 2_980, date: "2027-01-06T20:00:00.000Z" } })))).toContain("Действует до 7 января.");
  });
});
