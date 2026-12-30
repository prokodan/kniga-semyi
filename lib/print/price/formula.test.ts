// П1 (docs/v3/PRINT.md §3.2, §3.4): контрольные суммы Данила и правила чистой формулы.
import { describe, expect, it } from "vitest";
import type { PrintPages, PrintTariffBody } from "../types";
import { calc, KZT_RATE, partnerSum, profitOf, rateFresh, ruleOk, termsOk, type Rate } from "./formula";
import type { PriceRule, TariffTerms } from "./settings";

const RULE: PriceRule = {
  scope: "family", country: "KZ", kind: "standard", mode: "tariff", fixedKzt: 33_900, fixedCopyKzt: 17_900, profitKzt: 14_000, copyProfitKzt: 3_700, digitalCostKzt: 1_750,
  acquiringBp: 250, turnoverBp: 300, vatMode: "none", vatBp: 1_600, roundStep: 1_000, roundTail: 900, minPriceKzt: 19_900, maxPriceKzt: 79_900, minProfitKzt: 7_500,
  packagePages: null, setExtraKzt: null, quoteDays: 7, rateDays: 30,
};
const FULL: PriceRule = { ...RULE, kind: "full", profitKzt: 15_000, digitalCostKzt: 2_750, minPriceKzt: 24_900, maxPriceKzt: 99_900 };
const CENTER: PriceRule = { ...RULE, scope: "center", profitKzt: 9_200, minProfitKzt: 5_000, minPriceKzt: 14_900 };

type PagesBody = Extract<PrintTariffBody, { shape: "pages" }>;
const body = (o: Partial<PagesBody> = {}): PagesBody => ({ shape: "pages", base: 12_500, includedPages: 120, extraBw: 20, extraColor: 60, photoPage: 50, runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_200 }], ...o });
const terms = (o: Partial<TariffTerms> = {}): TariffTerms => ({ currency: "KZT", vatIncluded: true, vatBp: 0, leadDays: 5, minPages: 1, maxPages: 400, body: body(), ...o });
const pages = (o: Partial<PrintPages> = {}): PrintPages => {
  const p = { bw: 120, color: 0, photo: 0, blank: 0, ...o };
  return { ...p, total: p.bw + p.color + p.photo };
};
const go = (o: { rule?: PriceRule; terms?: TariffTerms | null; rate?: Rate | null; pages?: PrintPages; copies?: number; zone?: string } = {}) =>
  calc({ rule: RULE, terms: terms(), rate: KZT_RATE, pages: pages(), copies: 1, zone: "main", ...o });
/** Печать с упаковкой стоит ровно sum */
const printed = (sum: number) => terms({ body: body({ base: sum - 700 }) });

describe("контрольные суммы §3.2", () => {
  it.each([
    ["«Стандарт», первый", RULE, 13_200, 33_900],
    ["«Полная», первый", FULL, 19_800, 42_900],
    ["печать дороже на 8 000", RULE, 21_200, 41_900],
    ["печать дешевле на 7 200", RULE, 6_000, 25_900],
    ["печать дороже на 1 200", RULE, 14_400, 34_900],
    ["пакет центра", CENTER, 13_200, 27_900],
  ])("%s", (_n, rule, sum, price) => {
    expect(go({ rule, terms: printed(sum) }).price).toMatchObject({ state: "ok", mode: "tariff", firstKzt: price, totalKzt: price });
  });

  it("ещё один экземпляр — без доставки и цифры: 17 900 и 24 900", () => {
    expect(go({ copies: 2 }).price).toMatchObject({ firstKzt: 33_900, copyKzt: 17_900, totalKzt: 51_800 });
    expect(go({ rule: FULL, terms: printed(19_800), copies: 3 }).price).toMatchObject({ firstKzt: 42_900, copyKzt: 24_900, totalKzt: 92_700 });
  });

  it("части складываются в цену до тенге — и у тиража", () => {
    for (const copies of [1, 3, 20]) {
      const { sheet } = go({ copies });
      const p = sheet!.run;
      expect(p.costKzt).toBe(p.printKzt + p.packagingKzt + p.deliveryKzt + p.digitalKzt);
      expect(p.costKzt + p.feesKzt + p.profitKzt).toBe(sheet!.totalKzt);
      expect(p.deliveryKzt).toBe(2_200);
      expect(p.digitalKzt).toBe(1_750);
    }
  });

  it("вверх до …900: ровно 900 остаётся, на тенге больше — следующая", () => {
    const free: PriceRule = { ...RULE, acquiringBp: 0, turnoverBp: 0, minPriceKzt: 0, minProfitKzt: 0 };
    const at = (need: number) => go({ rule: { ...free, profitKzt: need - 17_150 } }).sheet!.firstKzt;
    expect([32_963, 33_900, 33_901].map(at)).toEqual([33_900, 33_900, 34_900]);
  });
});

describe("тариф", () => {
  const cost = (p: PrintPages, t = terms()) => partnerSum(t, { pages: p, copies: 1 })! - 2_200 - 700;

  it("включённые страницы съедают ч/б, потом цвет, потом фото; фото доплачивают всегда", () => {
    expect(cost(pages())).toBe(12_500);
    expect(cost(pages({ bw: 130 }))).toBe(12_500 + 10 * 20);
    expect(cost(pages({ bw: 112, photo: 8 }))).toBe(12_500 + 8 * 50);
    expect(cost(pages({ bw: 100, color: 30 }))).toBe(12_500 + 10 * 60);
    // 120 включённых съели ч/б: цветные и фото — сверх, у фото обе доплаты
    expect(cost(pages({ bw: 120, color: 2, photo: 8 }))).toBe(12_500 + 10 * 60 + 8 * 50);
  });

  it("ступени: первая, куда книга помещается; выше последней цены нет", () => {
    const t = terms({ maxPages: 160, body: { shape: "steps", steps: [{ upTo: 80, price: 9_000 }, { upTo: 120, price: 12_500 }, { upTo: 160, price: 15_000 }], runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_200 }] } });
    expect([40, 80, 81, 120, 160].map((n) => cost(pages({ bw: n }), t))).toEqual([9_000, 9_000, 12_500, 12_500, 15_000]);
    expect(partnerSum(t, { pages: pages({ bw: 161 }), copies: 1 })).toBeNull();
    expect(go({ terms: t, pages: pages({ bw: 161 }) }).price).toEqual({ state: "review", reason: "pages" });
    expect(go({ terms: t }).price).toMatchObject({ firstKzt: 33_900 });
  });

  it("скидка тиража — от печати, не от упаковки и доставки; 20 экземпляров", () => {
    const t = terms({ body: body({ runDiscounts: [{ from: 10, bp: 1_000 }, { from: 5, bp: 500 }] }) });
    expect(partnerSum(t, { pages: pages(), copies: 4 })).toBe(4 * 13_200 + 2_200);
    expect(partnerSum(t, { pages: pages(), copies: 5 })).toBe(5 * (11_875 + 700) + 2_200);
    expect(partnerSum(t, { pages: pages(), copies: 20 })).toBe(20 * (11_250 + 700) + 2_200);
    // 11 250 + 700 + 2 200 + 1 750 + 14 000 = 29 900 / 0,945 → 31 900; ещё: (11 950 + 3 700) / 0,945 → 16 900
    expect(go({ terms: t, copies: 20 }).price).toMatchObject({ firstKzt: 31_900, copyKzt: 16_900, totalKzt: 31_900 + 19 * 16_900 });
  });

  it("доставка — по зоне; незнакомая зона — «уточняем», а не чужая цена", () => {
    const t = terms({ body: body({ delivery: [{ zone: "main", price: 2_200 }, { zone: "far", price: 5_000 }] }) });
    expect(go({ terms: t, zone: "far" }).price).toMatchObject({ firstKzt: 36_900 });
    expect(go({ terms: t, zone: "moon" }).price).toEqual({ state: "review", reason: "other" });
    expect(partnerSum(t, { pages: pages(), copies: 1, zone: "moon" })).toBeNull();
  });

  it("НДС партнёра отдельно: прибавляем до расчёта, семье он не показан отдельной строкой", () => {
    const t = terms({ vatIncluded: false, vatBp: 1_600 });
    const { price, sheet } = go({ terms: t });
    expect(sheet!.first).toMatchObject({ printKzt: 14_500, packagingKzt: 812, deliveryKzt: 2_552 });
    expect(price).toMatchObject({ firstKzt: 35_900 });
    expect(partnerSum(t, { pages: pages(), copies: 1 })).toBe(17_864);
    // «с НДС» — цена уже полная, ставка на неё не влияет
    expect(go({ terms: terms({ vatBp: 1_600 }) }).price).toMatchObject({ firstKzt: 33_900 });
  });

  it("режим «плательщик НДС»: 16/116 внутри цены, НДС партнёра к зачёту", () => {
    const { price, sheet } = go({ rule: { ...RULE, vatMode: "payer" }, terms: terms({ vatBp: 1_600 }) });
    // зачёт: 1 724 + 96 + 303 = 2 123; (17 150 − 2 123 + 14 000) / (0,945 − 16/116) = 35 964 → 36 900
    expect(price).toMatchObject({ firstKzt: 36_900 });
    const vat = (36_900 * 16) / 116;
    expect(sheet!.first.feesKzt).toBe(Math.round(36_900 * 0.055 + vat) - 2_123);
    expect(sheet!.first.profitKzt).toBeGreaterThanOrEqual(14_000);
  });

  it("вторая валюта: × курс, каждая часть вверх до тенге", () => {
    const t = terms({ currency: "USD", body: body({ base: 23.99, packaging: 1.35, delivery: [{ zone: "main", price: 4.23 }] }) });
    const { sheet } = go({ terms: t, rate: { kztPerUnit: 520.5, asOf: "2026-12-20" } });
    expect(sheet!.first).toMatchObject({ printKzt: 12_487, packagingKzt: 703, deliveryKzt: 2_202 });
    expect(partnerSum(t, { pages: pages(), copies: 5 })).toBe(130.93);
  });

  it("нет курса: «по тарифу» закрыт, «фиксированная» работает со стартовыми затратами", () => {
    const t = terms({ currency: "USD" });
    expect(go({ terms: t, rate: null }).price).toEqual({ state: "closed", reason: "no_rate" });
    expect(go({ terms: t, rate: null, rule: { ...RULE, mode: "fixed" } }).sheet).toMatchObject({ firstKzt: 33_900, costFrom: "default" });
  });

  it("курсу не больше 30 дней", () => {
    const r = { kztPerUnit: 1, asOf: "2026-12-01" };
    expect(rateFresh(r, 30, new Date("2026-12-31T12:00:00Z"))).toBe(true);
    expect(rateFresh(r, 30, new Date("2027-01-01T00:00:00Z"))).toBe(false);
  });
});

describe("режимы и границы", () => {
  it("фиксированная: своя цена, затраты — из тарифа или стартовые с пометкой", () => {
    const fixed: PriceRule = { ...RULE, mode: "fixed" };
    expect(go({ rule: fixed, terms: null, rate: null, copies: 2 })).toMatchObject({ price: { state: "ok", mode: "fixed", firstKzt: 33_900, copyKzt: 17_900, totalKzt: 51_800 }, sheet: { costFrom: "default", first: { costKzt: 17_150, profitKzt: 14_886 } } });
    expect(go({ rule: fixed, terms: printed(14_400) }).sheet).toMatchObject({ firstKzt: 33_900, costFrom: "tariff", first: { costKzt: 18_350 } });
  });
  it("закрыто и нет тарифа", () => {
    expect(go({ rule: { ...RULE, mode: "closed" } }).price).toEqual({ state: "closed", reason: "mode" });
    expect(go({ terms: null }).price).toEqual({ state: "closed", reason: "no_tariff" });
  });
  it("вне границ и мало прибыли — «уточняем», разбор остаётся для команды", () => {
    expect(go({ rule: { ...RULE, maxPriceKzt: 33_000 } })).toMatchObject({ price: { state: "review", reason: "above_max" }, sheet: { firstKzt: 33_900 } });
    expect(go({ rule: { ...RULE, minPriceKzt: 40_000 } }).price).toEqual({ state: "review", reason: "below_min" });
    expect(go({ rule: { ...RULE, mode: "fixed" }, terms: printed(21_200) }).price).toEqual({ state: "review", reason: "low_profit" });
  });
  it("следующий экземпляр себе в убыток не продаём", () => {
    const rule: PriceRule = { ...RULE, mode: "fixed", fixedCopyKzt: 10_000 };
    expect(go({ rule }).price).toMatchObject({ state: "ok" });
    expect(go({ rule, copies: 2 }).price).toEqual({ state: "review", reason: "low_profit" });
  });
});

describe("прибыль после одной скидки §3.4", () => {
  const std = go().sheet!.costFirst;
  const full = go({ rule: FULL, terms: printed(19_800) }).sheet!.costFirst;
  it.each([
    [33_900, 14_886],
    [27_120, 8_478],
    [28_815, 10_080],
    // зачёт 14 900 + к оплате 16 150: зачтённое мы уже получили
    [31_050, 12_192],
    // пакет центра 27 900 − 10 %
    [25_110, 6_579],
  ])("«Стандарт», выручка %i → %i", (revenue, profit) => expect(profitOf(revenue, std, RULE)).toBe(profit));
  it.each([
    [42_900, 15_791],
    [34_320, 7_682],
    [36_465, 9_709],
  ])("«Полная», выручка %i → %i", (revenue, profit) => expect(profitOf(revenue, full, FULL)).toBe(profit));
  it("забыть про зачёт — получить мнимый убыток", () => expect(profitOf(16_150, std, RULE)).toBe(-1_888));
});

describe("что пускаем в базу", () => {
  it("тариф: деньги, страницы, зоны и ступени сходятся", () => {
    expect(termsOk(terms())).toBe(true);
    const steps = (s: { upTo: number; price: number }[], maxPages = 120) => terms({ maxPages, body: { shape: "steps", steps: s, runDiscounts: [], packaging: 0, delivery: [{ zone: "main", price: 0 }] } });
    expect(termsOk(steps([{ upTo: 80, price: 9_000 }, { upTo: 120, price: 12_000 }]))).toBe(true);
    const bad: TariffTerms[] = [
      terms({ currency: "kzt" }),
      terms({ vatBp: 5_001 }),
      terms({ leadDays: 0 }),
      terms({ minPages: 200, maxPages: 100 }),
      terms({ body: body({ base: -1 }) }),
      terms({ body: body({ base: 12_500.5 }) }),
      terms({ body: body({ base: Number.NaN }) }),
      terms({ body: body({ delivery: [{ zone: "far", price: 1 }] }) }),
      terms({ body: body({ delivery: [{ zone: "main", price: 1 }, { zone: "main", price: 2 }] }) }),
      terms({ body: body({ runDiscounts: [{ from: 5, bp: 10_000 }] }) }),
      terms({ body: { ...body(), shape: "free" } as unknown as PrintTariffBody }),
      terms({ body: null as unknown as PrintTariffBody }),
      steps([{ upTo: 120, price: 9_000 }, { upTo: 80, price: 12_000 }]),
      steps([{ upTo: 80, price: 9_000 }]),
    ];
    expect(bad.map(termsOk)).toEqual(bad.map(() => false));
    expect(termsOk(terms({ currency: "USD", body: body({ base: 23.99 }) }))).toBe(true);
    expect(termsOk(terms({ currency: "USD", body: body({ base: 23.999 }) }))).toBe(false);
  });
  it("настройки: те же границы, что у базы", () => {
    expect(ruleOk(RULE)).toBe(true);
    const bad: Partial<PriceRule>[] = [{ mode: "fixed", fixedKzt: null }, { profitKzt: 1.5 }, { profitKzt: -1 }, { roundTail: 1_000 }, { minPriceKzt: 80_000 }, { acquiringBp: 3_001 }, { quoteDays: 0 }, { country: "Kazakhstan" }, { vatMode: "payer", vatBp: 5_000, acquiringBp: 3_000, turnoverBp: 3_000 + 1 }];
    expect(bad.map((o) => ruleOk({ ...RULE, ...o }))).toEqual(bad.map(() => false));
  });
});
