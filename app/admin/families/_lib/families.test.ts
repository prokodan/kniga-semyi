// #201: админка «Семьи» — главы готово / всего, книга, цена по заказу (тариф + допы), расход ИИ, фильтры.
import { describe, expect, it } from "vitest";
import { formatKzt } from "@/lib/payments/plans";
import { buildAdminFamilies, familiesLimit, FAMILIES_PAGE, filterAdminFamilies, pageAdminFamilies, priceLabel, priceOfOrder, priceOfOrderV2, totals, type AdminFamilyRows, type OrderV2Pick } from "./families";

const OLD = "2026-11-20T10:00:00Z";
const NEW = "2026-11-25T10:00:00Z";

function rows(): AdminFamilyRows {
  return {
    families: [
      { id: "aaaaaaaa-1", name: "Ким", source: "family", is_demo: false, access_token: "tok/a", created_at: OLD },
      { id: "bbbbbbbb-2", name: "Ли", source: "kiosk", is_demo: false, access_token: "tok-b", created_at: NEW },
      { id: "cccccccc-3", name: "Демо", source: "family", is_demo: true, access_token: "tok-c", created_at: OLD },
    ],
    stories: [
      { id: "s1", family_id: "aaaaaaaa-1", status: "ready", parent_story_id: null },
      { id: "s2", family_id: "aaaaaaaa-1", status: "editing", parent_story_id: null },
      { id: "s3", family_id: "aaaaaaaa-1", status: "ready", parent_story_id: "s1" }, // уточнение — не глава
      { id: "s4", family_id: "aaaaaaaa-1", status: "skipped", parent_story_id: null }, // отказ — не глава
      { id: "s5", family_id: "bbbbbbbb-2", status: "failed", parent_story_id: null },
    ],
    books: [
      { family_id: "aaaaaaaa-1", status: "failed", page_count: null, created_at: OLD },
      { family_id: "aaaaaaaa-1", status: "ready", page_count: 18, created_at: NEW },
    ],
    orders: [
      { family_id: "aaaaaaaa-1", product: "digital", amount_kzt: 6_900, extras: [], status: "paid_demo", created_at: OLD },
      { family_id: "aaaaaaaa-1", product: "digital", amount_kzt: 21_800, extras: ["plan:digital-2", "tale"], status: "paid_demo", created_at: NEW },
      { family_id: "bbbbbbbb-2", product: "print", amount_kzt: 39_900, extras: [], status: "cancelled", created_at: NEW },
    ],
    usage: [
      { story_id: "s1", cost_usd: "0.0125" },
      { story_id: "s3", cost_usd: 0.0025 },
      { story_id: "s5", cost_usd: 0.001 },
      { story_id: null, cost_usd: 5 },
      { story_id: "чужая", cost_usd: 1 },
      // #204: сказка и картинки — без истории, но с семьёй
      { story_id: null, family_id: "aaaaaaaa-1", cost_usd: 0.05 },
    ],
  };
}

describe("админка «Семьи»", () => {
  it("главы готово / всего без уточнений и отказов; последняя книга; новые сверху", () => {
    const list = buildAdminFamilies(rows());
    expect(list.map((f) => f.shortId)).toEqual(["bbbbbbbb", "aaaaaaaa", "cccccccc"]);
    const kim = list[1]!;
    expect(kim.chapters).toEqual({ ready: 1, total: 2, failed: 0 });
    expect(kim.book).toEqual({ status: "ready", pages: 18 });
    expect(list[0]!.chapters).toEqual({ ready: 0, total: 1, failed: 1 });
    expect(list[2]!.book.status).toBe("none");
  });

  it("цена: последний оплаченный заказ — тариф + допы; отменённый не считается → «не выбран»", () => {
    const [li, kim, demo] = buildAdminFamilies(rows());
    expect(kim!.price).toEqual({ plan: "Цифровая · Стандарт", extras: ["Сказка для внуков"], amountKzt: 21_800, status: "оплачено (демо)" });
    expect(priceLabel(kim!.price)).toBe("Цифровая · Стандарт + Сказка для внуков = 21 800 ₸");
    expect(li!.price).toBeNull();
    expect(demo!.price).toBeNull();
    expect(priceLabel(null)).toBe("не выбран");
  });

  it("тариф первого уровня без допов", () => {
    expect(priceOfOrder({ product: "print", extras: [], amount_kzt: 39_900, status: "paid_demo" }).plan).toBe("Печатная · Стандарт");
  });

  it("Т1 п. 5: покупка «Сказки 2.0» не читается как дубль и не подменяет цену книги", () => {
    expect(priceOfOrder({ product: "tale2" as never, extras: ["tale2"], amount_kzt: 6_900, status: "paid_demo" })).toEqual({
      plan: "Сказка 2.0",
      extras: [],
      amountKzt: 6_900,
      status: "оплачено (демо)",
    });
    expect(priceLabel(priceOfOrder({ product: "tale2" as never, extras: ["tale2"], amount_kzt: 6_900, status: "paid_demo" }))).toBe(`Сказка 2.0 = ${formatKzt(6_900)}`);
    expect(priceOfOrder({ product: "lang" as never, extras: ["lang:kk"], amount_kzt: 4_900, status: "paid_demo" })).toMatchObject({ plan: "Язык книги", extras: ["kk"] });

    const r = rows();
    r.orders = [
      // книга + позже купленная сказка: цена книги — книга, сказка — отдельной строкой
      { family_id: "aaaaaaaa-1", product: "digital", amount_kzt: 21_800, extras: ["plan:digital-2", "tale"], status: "paid_demo", created_at: OLD },
      { family_id: "aaaaaaaa-1", product: "tale2" as never, amount_kzt: 6_900, extras: ["tale2"], status: "paid_demo", created_at: NEW },
      // у семьи только сказка: книги нет — «не выбран», сказка в покупках
      { family_id: "bbbbbbbb-2", product: "tale2" as never, amount_kzt: 6_900, extras: ["tale2"], status: "paid_demo", created_at: NEW },
    ];
    const list = buildAdminFamilies(r);
    const kim = list.find((f) => f.shortId === "aaaaaaaa")!;
    const li = list.find((f) => f.shortId === "bbbbbbbb")!;
    expect(priceLabel(kim.price)).toBe(`Цифровая · Стандарт + Сказка для внуков = ${formatKzt(21_800)}`);
    expect(kim.addons.map(priceLabel)).toEqual([`Сказка 2.0 = ${formatKzt(6_900)}`]);
    expect(li.price).toBeNull();
    expect(li.addons).toHaveLength(1);
    expect(totals(list)).toMatchObject({ withOrder: 1, ordersKzt: 21_800 + 6_900 + 6_900 });
  });

  it("расход ИИ — по family_id или story_id своих историй (#204)", () => {
    const [li, kim] = buildAdminFamilies(rows());
    expect(kim!.aiUsd).toBe(0.065);
    expect(li!.aiUsd).toBe(0.001);
  });

  it("А1е: без раскрытия — псевдоним вместо имени, ссылок с токеном нет; демо — имя и ссылки", () => {
    const [li, kim, demo] = buildAdminFamilies(rows(), { revealed: new Set(), salt: "соль" });
    expect(kim!.label).toMatch(/^fam-[a-z2-9]{6}$/);
    expect(kim!.label).toBe(kim!.pseudo);
    expect(kim!.open).toBe(false);
    expect(kim!.links).toBeNull();
    expect(li!.label).not.toBe("Ли");
    expect(JSON.stringify([li, kim])).not.toMatch(/Ким|Ли"|tok/);
    expect(demo!.label).toBe("Демо");
    expect(demo!.links).toEqual({ family: "/f/tok-c", book: "/book/tok-c", names: "/f/tok-c/names" });
    expect(demo!.revealed).toBe(false);
  });

  it("А1е: без соли — «семья <короткий id>»; раскрытая — имя и ссылки с токеном (экранирован)", () => {
    const [li] = buildAdminFamilies(rows());
    expect(li!.label).toBe("семья bbbbbbbb");
    const [, kim] = buildAdminFamilies(rows(), { revealed: new Set(["aaaaaaaa-1"]), salt: undefined });
    expect(kim!.label).toBe("Ким");
    expect(kim!.revealed).toBe(true);
    expect(kim!.links).toEqual({ family: "/f/tok%2Fa", book: "/book/tok%2Fa", names: "/f/tok%2Fa/names" });
  });

  it("фильтр по источнику и демо; итоги", () => {
    const list = buildAdminFamilies(rows());
    expect(filterAdminFamilies(list, "kiosk", false).map((f) => f.shortId)).toEqual(["bbbbbbbb"]);
    expect(filterAdminFamilies(list, "family", true).map((f) => f.shortId)).toEqual(["aaaaaaaa"]);
    const t = totals(filterAdminFamilies(list, "all", false));
    expect(t).toMatchObject({ families: 3, family: 2, kiosk: 1, withOrder: 1, ordersKzt: 21_800, readyChapters: 1 });
  });
});

// #446 (флаг book_assembler): «пробелы» — пустые обязательные пункты костяка в карточке семьи
describe("#446 пробелы костяка в админке", () => {
  it("семья без костяка (интервью без флага) — gaps = null; с костяком — пустые must начатых глав", async () => {
    const { familyGaps, gapsLabel } = await import("./families");
    const r = rows();
    r.stories = [
      { id: "q1", family_id: "aaaaaaaa-1", status: "ready", parent_story_id: null, question_id: "roots-01", block: "roots" },
      { id: "q2", family_id: "aaaaaaaa-1", status: "ready", parent_story_id: null, question_id: "roots-06", block: "roots" },
      { id: "q3", family_id: "aaaaaaaa-1", status: "ready", parent_story_id: null, question_id: "roots-02", block: "roots" },
      { id: "q4", family_id: "aaaaaaaa-1", status: "skipped", parent_story_id: null, question_id: "roots-03", block: "roots" },
    ];
    r.spines = [
      { family_id: "aaaaaaaa-1", started_at: OLD, spine: { packs: ["general"], slots: {} } },
      { family_id: "aaaaaaaa-1", started_at: NEW, spine: { packs: ["general"], slots: { "R3.home_name": { value: "апа", sure: true } } } },
    ];
    const list = buildAdminFamilies(r);
    const kim = list.find((f) => f.id === "aaaaaaaa-1")!;
    expect(list.find((f) => f.id === "bbbbbbbb-2")!.gaps).toBeNull();
    expect(kim.gaps!.map((g) => `${g.item}:${g.reason}`)).toEqual(["R3:нет имени", "R4:пропущен", "R5:нет рассказа"]);
    expect(gapsLabel(kim.gaps!)).toBe("Корни: мама — нет имени; папа — пропущен; бабушки и дедушки — нет рассказа");
    expect(familyGaps(undefined, [])).toBeNull();
  });
});

// S1а (флаг payments_v2): «Цена книги» — из orders (№ заказа, скидка, возврат); заказа книги в orders нет — demo_orders.
describe("S1а: цена книги из orders", () => {
  const line = (sku: string, title: string, total: number, rule: string | null = null) => ({ sku, title, unitKzt: total, discountKzt: 0, totalKzt: total, rule });
  const o2 = (p: Partial<OrderV2Pick> & Pick<OrderV2Pick, "family_id" | "status" | "items" | "amount_kzt">): OrderV2Pick => ({
    id: crypto.randomUUID(),
    number: 1,
    mode: "demo",
    discount_kzt: 0,
    discount_rule: null,
    created_at: NEW,
    ...p,
  });

  it("оплаченный заказ книги важнее старого demo_orders; скидка и № в подписи; сказка — отдельной покупкой; возврат не в сумме", () => {
    const r = rows();
    r.ordersV2 = [
      o2({ family_id: "aaaaaaaa-1", number: 7, status: "paid", items: [line("book.digital.standard", "Цифровая · Стандарт", 11_920, "second_book")], amount_kzt: 11_920, discount_kzt: 2_980, discount_rule: "second_book" }),
      o2({ family_id: "aaaaaaaa-1", number: 8, status: "refunded", items: [line("extra.tale2", "Сказка", 6_900)], amount_kzt: 6_900 }),
      o2({ family_id: "aaaaaaaa-1", number: 9, status: "failed", items: [line("book.print.gift", "Печатная · Подарочная", 59_900)], amount_kzt: 59_900 }),
    ];
    const a = buildAdminFamilies(r).find((f) => f.id === "aaaaaaaa-1")!;
    expect(priceLabel(a.price)).toBe(`Цифровая · Стандарт (−${formatKzt(2_980)}, вторая книга) = ${formatKzt(11_920)}`);
    expect(a.price).toMatchObject({ status: "оплачено (демо) · № 7", order: { number: 7, refundable: true, paid: true } });
    expect(a.addons.map((x) => [x.plan, x.status, x.order?.refundable])).toEqual([["Сказка", "возврат · № 8", false]]);
    const t = totals([a]);
    expect(t.ordersKzt).toBe(11_920);
  });

  it("Р6а: потраченный зачёт Рода виден у заказа книги; неоплаченный заказ и чужая семья не считаются", () => {
    const tale = (discount: number) => ({ ...line("extra.tale2", "Сказка", 3_920, "rod_credit"), rodCreditKzt: discount });
    const book = o2({ family_id: "aaaaaaaa-1", number: 7, status: "paid", items: [line("book.digital.standard", "Цифровая · Стандарт", 14_900)], amount_kzt: 14_900 });
    const credit = (o: Partial<OrderV2Pick>) => {
      const r = rows();
      r.ordersV2 = [book, o2({ family_id: "aaaaaaaa-1", number: 8, status: "paid", items: [tale(2_980)], amount_kzt: 3_920, ...o })];
      return buildAdminFamilies(r).find((f) => f.id === "aaaaaaaa-1")!.price!.rodCredit;
    };
    expect(credit({})).toEqual({ kzt: 2_980, number: 8 });
    expect(credit({ status: "cancelled" })).toBeUndefined();
    expect(credit({ family_id: "bbbbbbbb-2" })).toBeUndefined();
  });

  it("Т12 (#1126): возвращено частично — «оплачено» по остатку, вернуть можно остаток; допы частично возвращённые видны", () => {
    const r = rows();
    r.ordersV2 = [
      o2({ family_id: "aaaaaaaa-1", number: 7, status: "partially_refunded", refunded_kzt: 4_900, items: [line("book.digital.standard", "Цифровая · Стандарт", 14_900)], amount_kzt: 14_900 }),
      o2({ family_id: "aaaaaaaa-1", number: 8, status: "partially_refunded", refunded_kzt: 900, items: [line("extra.tale2", "Сказка", 6_900)], amount_kzt: 6_900 }),
    ];
    const a = buildAdminFamilies(r).find((f) => f.id === "aaaaaaaa-1")!;
    expect(a.price).toMatchObject({
      status: `возвращено частично: ${formatKzt(4_900)} (демо) · № 7`,
      refundedKzt: 4_900,
      order: { number: 7, refundable: true, paid: true, remainingKzt: 10_000 },
    });
    expect(a.addons.map((x) => [x.status, x.order?.remainingKzt])).toEqual([[`возвращено частично: ${formatKzt(900)} (демо) · № 8`, 6_000]]);
    expect(totals([a]).ordersKzt).toBe(10_000 + 6_000);
  });

  it("без заказа книги в orders — прежняя строка из demo_orders; возвращённая книга — «возврат», вернуть нельзя", () => {
    const r = rows();
    r.ordersV2 = [o2({ family_id: "bbbbbbbb-2", status: "refunded", items: [line("book.digital.short", "Цифровая · Короткая", 12_900)], amount_kzt: 12_900 })];
    const list = buildAdminFamilies(r);
    expect(list.find((f) => f.id === "aaaaaaaa-1")!.price?.amountKzt).toBe(21_800);
    const b = list.find((f) => f.id === "bbbbbbbb-2")!;
    expect(b.price).toMatchObject({ status: "возврат · № 1", order: { refundable: false, paid: false } });
    expect(priceOfOrderV2(o2({ family_id: "x", status: "pending", items: [], amount_kzt: 0 })).status).toBe("ждёт оплаты · № 1");
  });
});

describe("#1064: страница списка семей (FAMILIES_PAGE, pageAdminFamilies)", () => {
  const fams = Array.from({ length: 70 }, (_, i) => ({ id: `${String(i).padStart(8, "0")}-2222-4333-8444-555555555555`, isDemo: i === 65, revealed: i === 68 }));
  const pinned = (f: (typeof fams)[number], lab: string | null = null) => f.isDemo || f.revealed || (lab !== null && f.id.startsWith(lab));

  it("?n=: число не меньше страницы и не больше 5 000, all — все, мусор — страница", () => {
    expect(familiesLimit(undefined)).toBe(FAMILIES_PAGE);
    expect(familiesLimit("60")).toBe(60);
    expect(familiesLimit("5")).toBe(FAMILIES_PAGE);
    expect(familiesLimit("999999")).toBe(FAMILIES_PAGE); // шесть знаков — не число страницы
    expect(familiesLimit("99999")).toBe(5_000);
    expect(familiesLimit("all")).toBe(Number.POSITIVE_INFINITY);
    expect(familiesLimit("-1")).toBe(FAMILIES_PAGE);
    expect(familiesLimit(["60"])).toBe(FAMILIES_PAGE);
  });

  it("первые карточки + закреплённые (демо, открытые) сверх страницы; остальное считается скрытым", () => {
    const { shown, hidden } = pageAdminFamilies(fams, FAMILIES_PAGE, (f) => pinned(f));
    expect(shown.map((f) => f.id)).toEqual([...fams.slice(0, FAMILIES_PAGE), fams[65]!, fams[68]!].map((f) => f.id));
    expect(hidden).toBe(70 - FAMILIES_PAGE - 2);
  });

  it("семья из ?lab= (8 знаков id) показывается, даже если она за страницей", () => {
    const { shown } = pageAdminFamilies(fams, FAMILIES_PAGE, (f) => pinned(f, "00000045"));
    expect(shown.some((f) => f.id.startsWith("00000045"))).toBe(true);
    expect(shown).toHaveLength(FAMILIES_PAGE + 3);
  });

  it("all — все и ничего скрытого; список короче страницы — без скрытых", () => {
    expect(pageAdminFamilies(fams, Number.POSITIVE_INFINITY, () => false)).toEqual({ shown: fams, hidden: 0 });
    expect(pageAdminFamilies(fams.slice(0, 5), FAMILIES_PAGE, () => false)).toEqual({ shown: fams.slice(0, 5), hidden: 0 });
  });
});
