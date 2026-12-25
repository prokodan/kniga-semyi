// 2А: экран оплаты без браузера — цена на карточках (#1904), уже купленная версия (#1943), подписи по языку книги (#1918),
// «код принят, но не влияет» (#1961), кнопка ждёт проверку промокода (#1911). Нажатия — e2e/oplata-ekran.family.spec.ts.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined, refresh: () => undefined, replace: () => undefined }) }));
import type { OwnedBook } from "@/lib/payments/books";
import { defaultPriceBook } from "@/lib/payments/catalog";
import { plansFrom, soonFrom } from "@/lib/payments/server";
import { CheckoutForm } from "./CheckoutForm";

const book = defaultPriceBook();
const own = (sku: string): OwnedBook => ({ sku, book: null, paidKzt: book.amounts[sku]! });
type Props = Parameters<typeof CheckoutForm>[0];
const form = (o: Partial<Props> & { ownedBooks?: OwnedBook[]; paidBooks?: number } = {}) => {
  const { ownedBooks = [], paidBooks = 0, ...rest } = o;
  return renderToStaticMarkup(createElement(CheckoutForm, { token: "tok", plans: plansFrom(book), extras: [], soon: soonFrom(book), v2: { priceBook: book, paidBooks, ownedBooks }, ...rest })).replace(/\s/g, " ");
};
/** Карточка тарифа: от её радио до следующей. */
const card = (html: string, plan: string) => html.split(`value="${plan}"`)[1]!.split("</label>")[0]!;

describe.each([false, true])("вид v3=%s", (v3) => {
  it("#1904: карточка печати семьи центра — старая цена, новая и за что скидка; как в итоге", () => {
    const html = form({ v3, centerPrint: { ref: "aknc", pct: 15 }, initialPlan: "print-1" });
    for (const [plan, was, now] of [["print-1", "39 900 ₸", "33 915 ₸"], ["print-2", "59 900 ₸", "50 915 ₸"]] as const) {
      const c = card(html, plan);
      expect(c).toContain(`${was}</s>`);
      expect(c).toContain(now);
      expect(c).toContain("Печать для семей центра");
    }
    expect(html.split('data-testid="checkout-total">')[1]).toMatch(/^33 915 ₸/);
    expect(card(html, "digital-2")).not.toContain("</s>");
  });

  it("#1904: без скидок карточки прежние — одна цена", () => {
    expect(form({ v3 })).not.toContain("card-price");
  });

  it("#1904: код общины из ссылки — на карточках та же цена, что в итоге", () => {
    const html = form({ v3, initialCommunity: { ref: "akcc", code: "AKC", title: "АКЦ" } });
    expect(card(html, "digital-2")).toContain("12 665 ₸");
    expect(html.split('data-testid="checkout-total">')[1]).toMatch(/^12 665 ₸/);
  });

  it("#1943: своя версия — помечена, сама не выбрана; выбрана по ссылке — ни итога 0 ₸, ни «Оплатить»", () => {
    const ownedBooks = [own("book.digital.standard")];
    const usual = form({ v3, ownedBooks, paidBooks: 1 });
    expect(card(usual, "digital-2")).toContain("Эта версия уже ваша");
    expect(card(usual, "digital-2").split(">")[0]).not.toContain("checked");
    expect(usual).toContain("checkout-pay");
    const linked = form({ v3, ownedBooks, paidBooks: 1, initialPlan: "digital-2" });
    expect(linked).toContain("checkout-owned");
    expect(linked).toContain('href="/f/tok"');
    expect(linked).not.toMatch(/checkout-pay|checkout-total/);
  });

  it("#1918: книга без корейского — экран без корейских подписей; с корейским — как раньше", () => {
    expect(form({ v3, korean: false })).not.toMatch(/[가-힣]/);
    expect(form({ v3 })).toContain("표준");
  });

  it("#1961: код общины не дал скидки — сказано прямо, а не «Код принят»", () => {
    const kept = form({ v3, paidBooks: 1, initialCommunity: { ref: "akcc", code: "AKC", title: "АКЦ" } });
    expect(kept).toContain("уже скидка больше");
    expect(kept).not.toContain("Код АКЦ подставлен");
    expect(form({ v3, initialCommunity: { ref: "akcc", code: "AKC", title: "АКЦ" } })).toContain("Код АКЦ подставлен");
  });

  it("#1911: код из ссылки ещё проверяется — «Оплатить» недоступна и цена на ней не обещана", () => {
    const pay = (html: string) => html.split('data-testid="checkout-pay"')[1]!.split("</button>")[0]!;
    const waiting = pay(form({ v3, promo: { initial: "LETO", giftHref: "/g" } }));
    expect(waiting).toMatch(/ disabled=""/);
    expect(waiting).toContain("Проверяем…");
    expect(pay(form({ v3 }))).not.toMatch(/ disabled=""/);
  });
});

describe("язык и аудиокнига (#1911)", () => {
  it("код из ссылки ещё проверяется — платить нельзя: ушла бы полная цена", async () => {
    const { AudiobookForm } = await import("./audiobook/AudiobookForm");
    const pay = (promo?: { initial?: string; giftHref: string }) =>
      renderToStaticMarkup(createElement(AudiobookForm, { token: "tok", kind: "base", lang: "ru", name: "русский", price: "7 900 ₸", ...(promo ? { promo } : {}) })).split('data-testid="audiobook-pay"')[1]!;
    expect(pay({ initial: "LETO", giftHref: "/g" })).toMatch(/ disabled="".*Проверяем…/);
    expect(pay({ giftHref: "/g" })).not.toMatch(/ disabled=""/);
    expect(pay()).not.toMatch(/ disabled=""/);
  });
});
