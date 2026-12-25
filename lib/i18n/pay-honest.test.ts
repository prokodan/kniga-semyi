// 2А: тексты оплаты не обещают лишнего — на всех языках каталога.
//   #1979 — правило возврата в кабинете не называет себя черновиком и не ссылается на неопубликованную оферту;
//   #1918 — книга на одном языке: в тарифе нет «PDF на двух языках», язык аудиокниги назван без «на языке «русский»».
import { describe, expect, it } from "vitest";
import { ONE_LANG_NOTE, PLANS, plansForLangs } from "@/lib/payments/plans";
import { LOCALES } from "./locales";
import { phrase } from "./phrases";
import { makeT } from "./translate";

describe("оплата: честные тексты на всех языках", () => {
  for (const l of LOCALES) {
    it(`${l}: правило возврата — без слова «черновик»`, () => {
      const s = makeT(l)("acc.book.pay.refundRule");
      expect(s).toMatch(/14/);
      expect(s).not.toMatch(/чернов|чернет|draft|taslak|жоба|초안/i);
    });
    it(`${l}: язык аудиокниги — не в кавычках после «на языке»`, () => {
      for (const k of ["ab.sale.base.note", "ab.pay.intro.base", "ab.pay.intro.lang", "ab.pay.intro.redo", "ab.pay.done.lang"] as const) {
        expect(makeT(l)(k, { lang: "X" }), k).not.toContain("«X»");
      }
    });
  }
  it("книга на одном языке: PDF — на языке книги; на двух — как было; цены и порядок те же", () => {
    const one = plansForLangs(PLANS, 1);
    expect(one.map((p) => p.note).join(" ")).not.toContain("двух языках");
    expect(one[0]!.note).toBe(ONE_LANG_NOTE);
    expect(one.map((p) => [p.id, p.priceKzt])).toEqual(PLANS.map((p) => [p.id, p.priceKzt]));
    expect(plansForLangs(PLANS, 2)).toEqual(PLANS);
    expect(phrase("en", ONE_LANG_NOTE)).toContain("the book's language");
  });
});
