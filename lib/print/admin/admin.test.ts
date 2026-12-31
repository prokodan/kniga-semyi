// П3 (#2163): чистые правила админки печати — поля форм, арифметика экрана цены, «чего не хватает», просрочки, слова.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { PriceParts, PrintPrice } from "../price";
import { calc, KZT_RATE, profitOf } from "../price/formula";
import type { PriceRule, TariffTerms } from "../price/settings";
import type { PrintOrderRow } from "../orders";
import { partnerSpec, priceRule, rateForm, startDate, parsed, numberOf, tariffTerms } from "./forms";
import { fitsTail, nextTail, profitAfter, splitFees } from "./math";
import { missingForTariff } from "./missing";
import { lateBy } from "./overdue";
import { middle, priceColumns, priceNotes, profitForPrice } from "./preview";
import { SAMPLES, samplePages } from "./samples";
import type { PartnerCard } from "./store";
import { termsDiff } from "./tariff-words";
import { count, isCountry, logRef, logWord, sum } from "./words";

const RULE: PriceRule = {
  scope: "family",
  country: "KZ",
  kind: "standard",
  mode: "fixed",
  fixedKzt: 33_900,
  fixedCopyKzt: 17_900,
  profitKzt: 14_000,
  copyProfitKzt: 3_700,
  digitalCostKzt: 1_750,
  acquiringBp: 250,
  turnoverBp: 300,
  vatMode: "none",
  vatBp: 1_600,
  roundStep: 1_000,
  roundTail: 900,
  minPriceKzt: 19_900,
  maxPriceKzt: 79_900,
  minProfitKzt: 7_500,
  packagePages: null,
  setExtraKzt: null,
  quoteDays: 7,
  rateDays: 30,
};
const form = (o: Record<string, string>) => new Map(Object.entries(o));
const RULE_FORM = {
  mode: "fixed",
  fixedKzt: "33 900",
  fixedCopyKzt: "17 900",
  profitKzt: "14 000",
  copyProfitKzt: "3700",
  digitalCostKzt: "1750",
  acquiringPct: "2,5",
  turnoverPct: "3",
  vatMode: "none",
  roundStep: "1000",
  roundTail: "900",
  minPriceKzt: "19900",
  maxPriceKzt: "79900",
  minProfitKzt: "7500",
};
const err = (f: () => unknown) => {
  const r = parsed(f);
  return r.ok ? null : r.error;
};

describe("поля форм", () => {
  it("числа с пробелами, запятой и знаком валюты", () => {
    expect([numberOf("33 900 ₸"), numberOf("2,5 %"), numberOf(""), numberOf("1\u00a0200")]).toEqual([33_900, 2.5, null, 1_200]);
    expect(numberOf("12abc")).toBeNaN();
  });

  it("настройка цены собирается из полей без изменений", () => {
    expect(priceRule(form(RULE_FORM), RULE)).toEqual(RULE);
  });

  it("фиксированная цена без суммы, вне границ и кривое округление — отказ словами", () => {
    expect(err(() => priceRule(form({ ...RULE_FORM, fixedKzt: "" }), RULE))).toContain("нужны обе суммы");
    expect(err(() => priceRule(form({ ...RULE_FORM, fixedKzt: "15900" }), RULE))).toContain("вне границ");
    expect(err(() => priceRule(form({ ...RULE_FORM, minPriceKzt: "90000" }), RULE))).toContain("Не дешевле");
    expect(err(() => priceRule(form({ ...RULE_FORM, roundTail: "1000" }), RULE))).toContain("меньше шага");
    expect(err(() => priceRule(form({ ...RULE_FORM, mode: "free" }), RULE))).toContain("режим");
    expect(err(() => priceRule(form({ ...RULE_FORM, profitKzt: "-5" }), RULE))).toContain("Наша прибыль");
  });

  it("закрыть печать можно и с пустой фиксированной ценой", () => {
    expect(priceRule(form({ ...RULE_FORM, mode: "closed", fixedKzt: "", fixedCopyKzt: "" }), RULE)).toMatchObject({ mode: "closed", fixedKzt: null });
  });

  it("у центра — свои страницы пакета и комплект", () => {
    const center: PriceRule = { ...RULE, scope: "center", packagePages: 160, setExtraKzt: 5_000 };
    expect(priceRule(form({ ...RULE_FORM, packagePages: "180", setExtraKzt: "6 000" }), center)).toMatchObject({ packagePages: 180, setExtraKzt: 6_000 });
    expect(err(() => priceRule(form(RULE_FORM), center))).toContain("Страниц в пакете");
  });

  it("дата начала: сегодня по Алматы — сейчас, завтра — с полуночи, прошлое — отказ", () => {
    const now = new Date("2026-12-30T20:30:00.000Z"); // в Алматы уже 31-е
    expect(startDate("2026-12-31", now)).toBe(now);
    expect(startDate("", now)).toBe(now);
    expect(startDate("2027-01-01", now).toISOString()).toBe("2026-12-31T19:00:00.000Z");
    expect(err(() => startDate("2026-12-30", now))).toContain("уже прошла");
    expect(err(() => startDate("2029-01-01", now))).toContain("не дальше года");
  });

  it("курс: не тенге, не из будущего", () => {
    const now = new Date("2026-12-30T08:00:00.000Z");
    expect(rateForm(form({ currency: "rub", kztPerUnit: "5,25", asOf: "2026-12-30" }), now)).toEqual({ currency: "RUB", kztPerUnit: 5.25, asOf: "2026-12-30" });
    expect(err(() => rateForm(form({ currency: "KZT", kztPerUnit: "1", asOf: "2026-12-30" }), now))).toContain("курс не нужен");
    expect(err(() => rateForm(form({ currency: "RUB", kztPerUnit: "5", asOf: "2026-12-31" }), now))).toContain("не позже сегодня");
  });

  it("требования к файлу: дробные вылеты можно, дробные страницы нельзя", () => {
    const f = { pageMultiple: "4", bleedMm: "3,5", trimWidthMm: "148", trimHeightMm: "210", sheetUm: "120", coverUm: "600", imageDpi: "300" };
    expect(partnerSpec(form(f)).bleedMm).toBe(3.5);
    expect(err(() => partnerSpec(form({ ...f, pageMultiple: "4,5" })))).toContain("целое");
  });
});

const TARIFF_FORM = {
  shape: "pages",
  base: "9000",
  includedPages: "80",
  extraBw: "30",
  extraColor: "90",
  photoPage: "0",
  packaging: "600",
  delivery: "2200",
  vatIncluded: "yes",
  vatPct: "16",
  minPages: "24",
  maxPages: "400",
  leadDays: "7",
};

describe("тариф", () => {
  it("по страницам и ступенями, скидки по порядку", () => {
    const t = tariffTerms(form({ ...TARIFF_FORM, "runFrom-0": "10", "runPct-0": "7,5", "runFrom-1": "5", "runPct-1": "5" }), "KZT");
    expect(t).toMatchObject({ currency: "KZT", vatIncluded: true, vatBp: 1_600, leadDays: 7, body: { shape: "pages", base: 9_000, delivery: [{ zone: "main", price: 2_200 }], runDiscounts: [{ from: 5, bp: 500 }, { from: 10, bp: 750 }] } });
    const s = tariffTerms(form({ ...TARIFF_FORM, shape: "steps", "upTo-0": "400", "stepPrice-0": "21000", "upTo-1": "120", "stepPrice-1": "12000" }), "KZT");
    expect(s.body).toMatchObject({ shape: "steps", steps: [{ upTo: 120, price: 12_000 }, { upTo: 400, price: 21_000 }] });
  });

  it("дыры в цифрах — отказ: ступени короче страниц, половина строки, две скидки на один тираж", () => {
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, shape: "steps", "upTo-0": "120", "stepPrice-0": "12000" }), "KZT"))).toContain("Последняя ступень");
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, shape: "steps" }), "KZT"))).toContain("хотя бы одну ступень");
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, "runFrom-0": "5" }), "KZT"))).toContain("очистите обе");
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, "runFrom-0": "5", "runPct-0": "5", "runFrom-1": "5", "runPct-1": "9" }), "KZT"))).toContain("один и тот же тираж");
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, minPages: "500" }), "KZT"))).toContain("больше");
  });

  it("копейки — только не в тенге", () => {
    expect(err(() => tariffTerms(form({ ...TARIFF_FORM, base: "9000,5" }), "KZT"))).toContain("целое");
    expect(tariffTerms(form({ ...TARIFF_FORM, base: "90,5" }), "USD").body).toMatchObject({ base: 90.5 });
  });

  it("«было / стало»: меняется только то, что изменили", () => {
    const was = tariffTerms(form(TARIFF_FORM), "KZT");
    const next = tariffTerms(form({ ...TARIFF_FORM, base: "9500" }), "KZT");
    expect(termsDiff(was, next).filter((l) => l.changed)).toEqual([{ name: "Книга с переплётом", was: "9\u00a0000\u00a0₸", next: "9\u00a0500\u00a0₸", changed: true }]);
    expect(termsDiff(null, next).some((l) => l.changed)).toBe(false);
  });
});

// Контрольные числа docs/v3/PRINT.md §3.4: «Стандарт» 33 900 ₸ — печать 13 200, доставка 2 200, ИИ и хранение 1 750, сборы 5,5 %.
const PARTS: PriceParts = { printKzt: 13_200, packagingKzt: 0, deliveryKzt: 2_200, digitalKzt: 1_750, costKzt: 17_150, feesKzt: 1_864, profitKzt: 14_886 };

describe("арифметика экрана", () => {
  it("банк и налог вместе дают сборы", () => {
    expect(splitFees(1_864, RULE, 33_900)).toEqual({ bankKzt: 848, taxKzt: 1_016 });
  });
  it("вторая книга −20 % оставляет 8 478 ₸", () => {
    expect(profitAfter({ priceKzt: 33_900, parts: PARTS }, 2_000)).toEqual({ priceKzt: 27_120, profitKzt: 8_478 });
  });
  it("желаемая цена: на …900 — как есть, иначе ближайшая сверху", () => {
    expect([fitsTail(35_900, RULE), fitsTail(35_000, RULE), nextTail(35_000, RULE), nextTail(35_901, RULE)]).toEqual([true, false, 35_900, 36_900]);
  });
  it("страницы для предпросмотра сходятся", () => {
    expect(SAMPLES.map((p) => p.total)).toEqual([80, 120, 200]);
    for (const p of [...SAMPLES, samplePages(200, 40)]) expect(p.bw + p.color + p.photo).toBe(p.total);
  });
});

describe("столбцы предпросмотра", () => {
  const ask = async (price: PrintPrice, parts: PriceParts | null) => priceColumns({ preview: async (o) => o.pages.map(() => ({ price, parts })) }, { rule: RULE });
  it("цена, разбор и прибыль со скидкой", async () => {
    const cols = await ask({ state: "ok", mode: "fixed", kind: "standard", copies: 1, firstKzt: 33_900, copyKzt: 17_900, totalKzt: 33_900 } as PrintPrice, PARTS);
    expect(middle(cols)).toMatchObject({ pages: 120, firstKzt: 33_900, copyKzt: 17_900, why: null, parts: { bankKzt: 848, taxKzt: 1_016, profitKzt: 14_886, lowKzt: 27_120, lowProfitKzt: 8_478 } });
  });
  it("цены нет — говорим почему, а разбор остаётся", async () => {
    const cols = await ask({ state: "review", reason: "low_profit" }, PARTS);
    expect(cols[0]).toMatchObject({ firstKzt: null, why: "уточняем цену: прибыль ниже минимальной", parts: { profitKzt: 14_886 } });
    expect((await ask({ state: "closed", reason: "no_tariff" }, null))[0]).toMatchObject({ parts: null, why: "оплата закрыта: нет действующего тарифа" });
  });
});

describe("обратный расчёт: прибыль, с которой цена и правда будет желаемой", () => {
  const TERMS: TariffTerms = {
    currency: "KZT", vatIncluded: false, vatBp: 0, leadDays: 7, minPages: 40, maxPages: 400,
    body: { shape: "steps", steps: [{ upTo: 100, price: 9_000 }, { upTo: 160, price: 12_000 }, { upTo: 400, price: 19_000 }], runDiscounts: [], packaging: 1_200, delivery: [{ zone: "main", price: 2_200 }] },
  };
  const real = { preview: async (o: { pages: readonly (typeof SAMPLES)[number][]; rule?: PriceRule }) => o.pages.map((pages) => {
    const { price, sheet } = calc({ rule: o.rule!, terms: TERMS, rate: KZT_RATE, pages, copies: 1, zone: "main" });
    return { price, parts: sheet?.first ?? null };
  }) };
  const rule: PriceRule = { ...RULE, mode: "tariff" };
  const { sheet } = calc({ rule, terms: TERMS, rate: KZT_RATE, pages: samplePages(120), copies: 1, zone: "main" });
  it("каждая цена на «…900» возвращается той же", async () => {
    for (let priceKzt = 26_900; priceKzt <= 79_900; priceKzt += 1_000) {
      const profitKzt = await profitForPrice(real, { rule, pages: 120, priceKzt, profitKzt: profitOf(priceKzt, sheet!.costFirst, rule) });
      expect(middle(await priceColumns(real, { rule: { ...rule, profitKzt } }))?.firstKzt, String(priceKzt)).toBe(priceKzt);
    }
  });
  it("29 900: 11 105, а не 11 106; цена вне шага — как посчитали", async () => {
    expect(await profitForPrice(real, { rule, pages: 120, priceKzt: 29_900, profitKzt: 11_106 })).toBe(11_105);
    expect(await profitForPrice(real, { rule, pages: 120, priceKzt: 30_000, profitKzt: 11_200 })).toBe(11_200);
  });
});

const card = (id: string, o: { status?: PartnerCard["partner"]["status"]; active?: boolean } = {}): PartnerCard => ({
  partner: { id, name: `Типография ${id}`, status: o.status ?? "active", currency: "KZT", pauseReason: null, fileNote: null, spec: {} } as unknown as PartnerCard["partner"],
  createdAt: "2026-12-30T00:00:00.000Z",
  countries: [{ country: "KZ", kind: "standard", priority: 10, active: o.active ?? true }],
  members: { manager: 0, staff: 0 },
  invites: 0,
  openOrders: 0,
  hasTariffs: false,
});

describe("«По тарифу»: чего не хватает", () => {
  const at = { country: "KZ", kind: "standard" as const, freshRates: [] as string[] };
  it("всё на месте — пусто; второй партнёр без тарифа не мешает", () => {
    expect(missingForTariff({ ...at, cards: [card("a"), card("b")], tariffs: [{ partnerId: "a", live: { currency: "KZT" }, waiting: null }] })).toEqual([]);
  });
  it("нет партнёра, выключена страна", () => {
    for (const cards of [[], [card("a", { active: false })]]) expect(missingForTariff({ ...at, cards, tariffs: [] })).toMatchObject([{ href: "/admin/print/partners" }]);
  });
  it("черновик без тарифа — два шага, каждый со ссылкой", () => {
    const m = missingForTariff({ ...at, cards: [card("a", { status: "draft" })], tariffs: [] });
    expect(m.map((x) => x.href)).toEqual(["/admin/print/partners/a#state", "/admin/print/prices/tariff?partner=a&country=KZ&kind=standard"]);
  });
  it("предложение партнёра ждёт нас; валюта без свежего курса", () => {
    expect(missingForTariff({ ...at, cards: [card("a")], tariffs: [{ partnerId: "a", live: null, waiting: "partner" }] })[0]?.text).toContain("ждёт нашего ответа");
    const rub = [{ partnerId: "a", live: { currency: "RUB" }, waiting: null }];
    expect(missingForTariff({ ...at, cards: [card("a")], tariffs: rub })[0]?.href).toBe("/admin/print/prices#rates");
    expect(missingForTariff({ ...at, cards: [card("a")], tariffs: rub, freshRates: ["RUB"] })).toEqual([]);
  });
});

describe("просрочки", () => {
  const o = (status: PrintOrderRow["status"], x: Partial<Pick<PrintOrderRow, "due_at" | "assigned_at">>) => ({ status, due_at: null, assigned_at: null, ...x });
  it("не принял за 24 рабочих часа: выходные не считаются", () => {
    const friday = o("new", { assigned_at: "2026-12-11T10:00:00.000Z" });
    expect(lateBy(friday, new Date("2026-12-13T10:00:00.000Z"))).toBeNull();
    expect(lateBy(friday, new Date("2026-12-14T10:00:01.000Z"))).toBe("accept");
  });
  it("срок отправки прошёл — просрочен, пока книга не ушла", () => {
    const now = new Date("2026-12-20T00:00:00.000Z");
    const due_at = "2026-12-18T18:59:59.000Z";
    expect((["accepted", "printing", "ready", "defect", "sent", "delivered", "cancelled"] as const).map((s) => lateBy(o(s, { due_at }), now))).toEqual(["due", "due", "due", "due", null, null, null]);
  });
});

describe("слова", () => {
  it("склонения, суммы, страны", () => {
    expect([1, 2, 5, 11, 21, 112].map((n) => count(n, "заказ", "заказа", "заказов"))).toEqual(["1 заказ", "2 заказа", "5 заказов", "11 заказов", "21 заказ", "112 заказов"]);
    expect([sum(15_400, "KZT"), sum(90.5, "USD")]).toEqual(["15\u00a0400\u00a0₸", "90,50\u00a0USD"]);
    expect([isCountry("KZ"), isCountry("kz"), isCountry("ZZ"), isCountry("QX")]).toEqual([true, false, false, false]);
  });
  it("журнал читается словами, чужая запись видна кодом", () => {
    expect(logRef("partner_country", "KZ standard off")).toBe("Казахстан · Стандарт · выключена");
    expect(logRef("rate", "USD:2026-12-31")).toBe("USD · 31.12.2026");
    expect(logRef("member_invited", "6f0e0a52-1111-4222-8333-444455556666")).toBe("");
    expect(logRef("price_rule", "family:KZ:full:v2:tariff")).toBe("Семьи · Казахстан · Полная · версия 2 · По тарифу партнёра");
    expect(logWord("payout_paid")).toBe("payout paid");
  });
  it("тип тарифа подходит словам", () => {
    const t: TariffTerms = tariffTerms(form(TARIFF_FORM), "KZT");
    expect(termsDiff(null, t).find((l) => l.name === "НДС")?.next).toBe("в цене, 16 %");
  });
});

describe("почему цены нет", () => {
  const column = (pages: number, why: string | null) => ({ pages, state: "closed" as const, why, firstKzt: null, copyKzt: null, parts: null });
  it("одна причина у всех — одна фраза, разные — со страницами", () => {
    expect(priceNotes([80, 120, 200].map((n) => column(n, "оплата закрыта: нет действующего тарифа")))).toEqual(["Оплата закрыта: нет действующего тарифа."]);
    expect(priceNotes([column(80, null), column(120, "уточняем цену: цена выше нашей верхней границы"), column(200, "уточняем цену: страниц больше, чем в тарифе")])).toEqual([
      "Книга в 120 страниц — уточняем цену: цена выше нашей верхней границы.",
      "Книга в 200 страниц — уточняем цену: страниц больше, чем в тарифе.",
    ]);
    expect(priceNotes([column(80, null)])).toEqual([]);
  });
  it("при фиксированной цене не пугает «оплата закрыта»: семьи платят как платили", () => {
    expect(priceNotes([column(80, "оплата закрыта: нет действующего тарифа")], true)).toEqual(["По тарифу пока не посчитать: нет действующего тарифа."]);
  });
});
