// 2А: слова и цены экрана оплаты — чистые правила (#1904, #1909, #1943, #1961). Цена карточки = итог того же расчёта, что у сервера.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/locales";
import { makeT } from "@/lib/i18n/translate";
import type { OwnedBook } from "./books";
import { COMMUNITY_PCT, defaultPriceBook } from "./catalog";
import { quote } from "./pricing";
import { PLANS } from "./plans";
import { communityKept, payErrorText, planPrice, startPlan, type PlanPriceInput } from "./screen";

const t = makeT("ru");
const book = defaultPriceBook();
const community = { ref: "akcc", pct: COMMUNITY_PCT };
const own = (sku: string): OwnedBook => ({ sku, book: null, paidKzt: book.amounts[sku]! }) as OwnedBook;
const input = (o: Partial<PlanPriceInput> = {}): PlanPriceInput => ({ book, paidBooks: 0, owned: [], editions: false, ...o });

describe("#1904: цена на карточке тарифа — та же, что в итоге", () => {
  it("семья центра: печать со скидкой и подписью, цифра — как в прайсе", () => {
    const i = input({ centerPrint: { ref: "aknc", pct: 15 } });
    expect(planPrice("print-1", i)).toMatchObject({ payKzt: 33_915, fullKzt: 39_900, label: "pay.centerPrint" });
    expect(planPrice("print-2", i)).toMatchObject({ payKzt: 50_915, fullKzt: 59_900 });
    expect(planPrice("digital-2", i)).toMatchObject({ payKzt: 14_900, fullKzt: 14_900, label: null });
  });
  it("вторая книга, зачёт цифровой, код общины", () => {
    expect(planPrice("print-1", input({ paidBooks: 1 }))).toMatchObject({ payKzt: 31_920, label: "pay.secondBook" });
    expect(planPrice("print-2", input({ paidBooks: 1, owned: [own("book.digital.standard")] }))).toMatchObject({ payKzt: 45_000, fullKzt: 59_900, label: "pay.credit.digital" });
    expect(planPrice("digital-2", input({ community }))).toMatchObject({ payKzt: 12_665, label: "pay.community.label" });
  });
  it("для каждого тарифа совпадает с расчётом заказа", () => {
    const i = input({ paidBooks: 1, community, centerPrint: { ref: "aknc", pct: 15 }, rod: null });
    for (const p of PLANS) {
      const x = planPrice(p.id, i)!;
      const line = quote({ items: [{ sku: x.sku }], book, paidBooks: 1, owned: [], community, centerPrint: i.centerPrint }).lines[0]!;
      expect(x.payKzt).toBe(line.totalKzt);
    }
  });
});

describe("#1943: уже купленная версия", () => {
  const owned = [own("book.digital.standard")];
  it("помечена и не выбирается сама: сначала доплата, потом печать", () => {
    expect(planPrice("digital-2", input({ paidBooks: 1, owned }))!.owned).toBe(true);
    expect(startPlan(PLANS, (id) => planPrice(id, input({ paidBooks: 1, owned }))!.owned)).toBe("digital-3");
    expect(startPlan(PLANS, (id) => planPrice(id, input({ paidBooks: 1, owned: [own("book.digital.full")] }))!.owned)).toBe("print-1");
  });
  it("ничего не куплено — «Стандарт», как раньше; тариф из ссылки остаётся", () => {
    expect(startPlan(PLANS, () => false)).toBe("digital-2");
    expect(startPlan(PLANS, () => true, "digital-2")).toBe("digital-2");
    expect(startPlan(PLANS, () => false, "print-1")).toBe("print-1");
    expect(startPlan(PLANS, () => false, "нет-такого")).toBe("digital-2");
  });
});

describe("#1961: код принят, но на цену не влияет", () => {
  const line = (sku: string, o: object) => quote({ items: [{ sku }], book, paidBooks: 0, owned: [], community, ...o }).lines[0]!;
  it("вторая книга дешевле кода; один код — работает", () => {
    expect(communityKept(line("book.digital.standard", { paidBooks: 1 }), COMMUNITY_PCT)).toBe(true);
    expect(communityKept(line("book.digital.standard", {}), COMMUNITY_PCT)).toBe(false);
  });
  it("после зачёта: код на остаток работает, скидка Рода больше — нет", () => {
    const owned = [own("book.digital.standard")];
    expect(communityKept(line("book.print.standard", { owned, paidBooks: 1 }), COMMUNITY_PCT)).toBe(false);
    expect(communityKept(line("book.print.standard", { owned, paidBooks: 1, rodCredit: { kzt: 14_900 } }), COMMUNITY_PCT)).toBe(true);
  });
});

describe("#1909: слова ошибки", () => {
  it.each(LOCALES)("%s: обрыв связи — своими словами, текст браузера не показываем", (locale) => {
    const tt = makeT(locale);
    for (const m of ["Failed to fetch", "Load failed", "NetworkError when attempting to fetch resource."]) expect(payErrorText(new TypeError(m), tt, "pay.err.order")).toBe(tt("pay.err.net"));
  });
  it("ответ сервера — как есть; чужая ошибка кода — общие слова", () => {
    expect(payErrorText(new Error("Код закончился"), t, "pay.err.order")).toBe("Код закончился");
    expect(payErrorText(new TypeError("x is not a function"), t, "pay.err.order")).toBe(t("pay.err.order"));
    expect(payErrorText("?", t, "pay.err.order")).toBe(t("pay.err.order"));
  });
});
