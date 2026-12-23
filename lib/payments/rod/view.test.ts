// Р6б (docs/v3/ROD.md §11): «показали = взяли». Экран считает вид Рода (rodView → rodFor → quote), заказ — сервис оплат; здесь обе
// стороны сходятся на одних и тех же вымышленных семьях: книга, печать, доп, промокод, чужая бронь, выключенная скидка.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import type { TestBook } from "@/lib/rod/testing/bed";
import { defaultPriceBook } from "../catalog";
import { quote } from "../pricing";
import { openKeyOf } from "../service";
import type { RodNo, RodOffer } from "./service";
import { DIFF, FULL, LESS, memoryWorld, type RodWorldT } from "./testing";
import { expects, extraPrice, rodFor, rodInputs, rodView, sumKey, type RodView } from "./view";

const book = defaultPriceBook();
const TALE = "extra.tale2"; // 6 900
const LANG = { sku: "extra.lang", meta: { lang: "kk" } };
const item = (sku: string) => (sku === LANG.sku ? LANG : sku.startsWith("extra.audiobook") ? { sku, meta: { lang: sku === "extra.audiobook" ? "ru" : "kk" } } : { sku });

let w: RodWorldT;
let a: TestBook;
beforeEach(async () => {
  w = memoryWorld();
  a = await w.host();
});
const all = async (b: TestBook) => rodView(await w.rodMoney.offer(b.familyId));
const view = async (b: TestBook, sku: string) => rodFor(await all(b), openKeyOf([item(sku)]))!;
/** Сумма, которую покажет экран: книга и печать — форма оплаты, доп — extraPrice */
async function shown(b: TestBook, sku: string): Promise<number> {
  const v = await view(b, sku);
  if (sku.startsWith("extra.")) return extraPrice(book, sku, book.amounts[sku]!, v).kzt;
  const owned = await w.p.ownedBooksOf(b.familyId);
  return quote({ items: [{ sku }], book, paidBooks: 0, owned, ...rodInputs(v) }).amountKzt;
}

describe("показали = взяли", () => {
  it("книга: до подтверждения, после и у семьи без Рода — заказ на ту же сумму", async () => {
    const b = await w.book();
    expect(await shown(b, "book.digital.standard")).toBe(FULL);
    await w.join(a, b);
    for (const [sku, kzt] of [["book.digital.short", 10_320], ["book.digital.standard", LESS], ["book.digital.full", 13_520]] as const) {
      expect(await shown(b, sku)).toBe(kzt);
      expect(await w.price(b, sku, { expectKzt: kzt })).toBe(kzt);
    }
    const o = await w.buy(b, "book.digital.standard", { expectKzt: LESS });
    expect(o).toMatchObject({ status: "paid", amount_kzt: LESS });
  });

  it("зачёт: язык, сказка, аудиокнига и печать — каждый товар по той цене, что была на экране", async () => {
    for (const [sku, kzt] of [["extra.lang", 1_920], [TALE, 3_920], ["extra.audiobook", 3_920], ["extra.audiobook.lang", 0], ["book.print.standard", 39_900 - FULL - DIFF]] as const) {
      const { b } = await w.credited(a);
      // дорожка на другом языке — только к основной; зачёт ещё не действует, основная куплена по полной цене
      if (sku === "extra.audiobook.lang") expect((await w.buy(b, "extra.audiobook", { expectKzt: await shown(b, "extra.audiobook") })).amount_kzt).toBe(6_900);
      await w.built(b);
      expect(await shown(b, sku), sku).toBe(kzt);
      const o = await w.buy(b, sku, { expectKzt: kzt });
      expect(o, sku).toMatchObject({ status: "paid", amount_kzt: kzt, discount_rule: sku.startsWith("book.") ? "print_credit" : "rod_credit" });
      expect((await w.credit(b))!.state, sku).toBe("used");
      // потрачен — цены снова обычные, слов о зачёте нет
      expect(await all(b)).toMatchObject({ credit: null, note: null });
      expect(await shown(b, TALE)).toBe(6_900);
    }
  });

  it("зачётом уже начали платить за сказку: у сказки цена та же, у остального — полная, и заказ на неё проходит", async () => {
    const { b } = await w.credited(a);
    await w.built(b);
    await w.order(b, TALE, { expectKzt: 3_920 });
    expect((await all(b)).heldBy).toBe(openKeyOf([{ sku: TALE }]));
    expect(await view(b, TALE)).toMatchObject({ credit: { kzt: DIFF }, note: { kind: "active" } });
    expect(await shown(b, TALE)).toBe(3_920);
    expect(await view(b, "extra.lang")).toMatchObject({ credit: null, note: { kind: "busy", kzt: DIFF } });
    expect(await shown(b, "extra.lang")).toBe(4_900);
    expect((await w.order(b, "extra.lang", { expectKzt: 4_900 })).amount_kzt).toBe(4_900);
    // бронь кончилась — зачёт снова свободен для любого товара
    w.clock.days(1);
    expect((await all(b)).heldBy).toBeNull();
    expect(await shown(b, "extra.audiobook")).toBe(3_920);
  });

  it("старая сумма с экрана — заказа нет; повтор с новой суммой — новый ключ", async () => {
    const { b } = await w.credited(a);
    await w.built(b);
    await expect(w.order(b, TALE, { expectKzt: 6_900 })).rejects.toMatchObject({ code: "not_sellable" });
    expect([sumKey(undefined), sumKey(0), sumKey(3_920)]).toEqual(["", ":0", ":3920"]);
  });

  it("скидки не складываются: Род и промокод, Род и сообщество, вторая книга — берётся одна, большая", () => {
    const base = { items: [{ sku: "book.digital.standard" }], book, rod: { pct: 20 }, rodCredit: null };
    for (const q of [quote({ ...base, paidBooks: 1 }), quote({ ...base, paidBooks: 0, community: { ref: "akcc", pct: 15 } })]) {
      expect(q.amountKzt).toBe(LESS);
      expect(q.lines).toHaveLength(1);
    }
  });

  it("книгу вернули — зачёт сгорел: цена обычная, на экране ни слова", async () => {
    const { b, order } = await w.credited(a);
    await w.built(b);
    expect(await shown(b, TALE)).toBe(3_920);
    await w.refund(order);
    expect(await all(b)).toMatchObject({ credit: null, note: null });
    expect(await shown(b, TALE)).toBe(6_900);
    expect(await w.price(b, TALE)).toBe(6_900);
  });
});

describe("слова на экране", () => {
  const offer = (o: Partial<RodOffer>): RodOffer => ({ discount: { state: "off", why: "no_rod" }, rod: null, credit: null, creditState: null, ...o });

  it("причина отказа не выходит из модуля: для любой — один и тот же пустой вид", () => {
    const why: RodNo[] = ["no_owner", "no_rod", "not_first", "had", "busy", "sponsor", "limit"];
    const views = why.map((x) => rodView(offer({ discount: { state: "off", why: x } })));
    for (const v of views) expect(v).toEqual({ rod: null, credit: null, waiting: null, note: null, heldBy: null });
    expect(JSON.stringify(views)).not.toMatch(/sponsor|limit|why/);
  });

  it("запрос ждёт — «ждём подтверждения», цены это не меняет", async () => {
    const b = await w.book();
    await w.rod.acceptWarning(a);
    await w.rod.acceptWarning(b);
    const { token } = await w.rod.invite(a, { anchor: a.people[0]! });
    await w.rod.request(b, token);
    const v = await all(b);
    expect(v).toMatchObject({ rod: null, credit: null, waiting: 20 });
    expect(await shown(b, "book.digital.standard")).toBe(FULL);
  });

  it("зачёт: рано — дата начала, можно — дата конца, потрачен, истёк, сгорел — молчим", async () => {
    const { b, order } = await w.credited(a);
    expect((await all(b)).note).toEqual({ kind: "pending", kzt: DIFF, date: new Date(Date.parse(order.paid_at!) + 14 * 86_400_000).toISOString() });
    await w.built(b);
    expect((await all(b)).note).toMatchObject({ kind: "active", kzt: DIFF });
    w.clock.days(91);
    expect(await all(b)).toMatchObject({ credit: null, note: null });
    const state = { kzt: DIFF, from: null, until: null, frozen: false, busy: false, heldBy: null };
    for (const s of ["used", "expired", "burned"] as const) expect(rodView(offer({ creditState: { ...state, state: s } })).note).toBeNull();
    expect(rodView(offer({ creditState: { ...state, state: "active", frozen: true } })).note).toMatchObject({ kind: "frozen" });
  });
});

describe("Рода нет (флаг выключен)", () => {
  it("ни полей в расчёте, ни суммы в запросе, ни хвоста у ключа, цена допа — как дал экран", () => {
    const off: RodView | null = null;
    expect(rodInputs(off)).toEqual({});
    expect(expects(off, 14_900)).toEqual({});
    expect(rodFor(off, "extra.tale2")).toBeNull();
    expect(extraPrice(book, TALE, 6_900, off)).toEqual({ kzt: 6_900, creditKzt: 0 });
    expect(extraPrice(book, "extra.unknown", 5_000, { rod: null, credit: { kzt: 100 }, waiting: null, note: null, heldBy: null })).toEqual({ kzt: 5_000, creditKzt: 0 });
  });
});
