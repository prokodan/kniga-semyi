// П6 (#2167, docs/v3/PRINT.md §7): печать в пакете центра — та же функция цены, что у семьи, со своими правилами. Контрольные суммы Данила:
// 27 900 ₸ до 160 страниц, комплект с аудиокнигой — плюс 5 000 ₸; прибыль не ниже 5 000 ₸ и по договору центра.
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const alerts = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/privacy/server", () => ({ sendAccessAlert: async (text: string) => void alerts.push(text) }));

import { memoryMoneyStore } from "@/lib/db/centers/money";
import { EXAMPLE_PRICES } from "@/lib/db/centers/money/example-prices";
import { EXAMPLE_A as A } from "@/lib/db/centers/example";
import { partnerRow, printMemory, resetPrintMemory } from "@/lib/db/print/memory";
import { priceStore } from "@/lib/db/print/price";
import { createRules } from "@/lib/print/price/rules";
import type { PriceRule, TariffTerms } from "@/lib/print/price/settings";
import { createTariffs } from "@/lib/print/price/tariffs";
import type { PrintTariffBody } from "@/lib/print/types";
import { centerPrices, issueInvoice } from "./invoices";
import { packagePages, packageRows } from "./print-package";

type Row = Parameters<typeof packageRows>[1][number];
const base: Row[] = EXAMPLE_PRICES.map((p) => ({ sku: p.sku, amountKzt: p.amount_kzt, minQty: p.min_qty, own: false }));
const PRINT = 27_900;
const SET = 32_900;

beforeEach(() => {
  for (const [k, v] of Object.entries({ FLAGS_ON: "centers_v1,print_partners_v1", DATABASE_URL: "" })) vi.stubEnv(k, v);
  resetPrintMemory();
  alerts.length = 0;
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const of = (rows: readonly Row[], sku: string) => rows.filter((r) => r.sku === sku).map((r) => r.amountKzt);
const now = async (rows: Row[] = base, org = A) => {
  const r = await packageRows(org, rows);
  return { print: of(r, "center.print"), set: of(r, "center.set") };
};
/** Договор центра: своя цена вместо общей — так строки отдаёт хранилище */
const contract = (sku: string, amountKzt: number): Row[] => [...base.filter((r) => r.sku !== sku), { sku, amountKzt, minQty: 1, own: true }];

/** Книга до 160 страниц стоит у партнёра sum вместе с упаковкой, доставка — 2 200 */
async function partner(sum: number): Promise<string> {
  const row = partnerRow();
  printMemory().print_partners.push(row);
  printMemory().print_partner_countries.push({ partner_id: row.id, country: "KZ", kind: "standard", priority: 100, active: true, created_at: row.created_at });
  const body: PrintTariffBody = { shape: "steps", steps: [{ upTo: 160, price: sum - 700 }, { upTo: 300, price: sum + 9_300 }], runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_200 }] };
  const terms: TariffTerms = { currency: "KZT", vatIncluded: true, vatBp: 0, leadDays: 5, minPages: 1, maxPages: 300, body };
  const t = createTariffs(priceStore()!);
  const p = await t.propose({ partnerId: row.id, country: "KZ", kind: "standard", terms, side: "partner", author: "Партнёр" });
  if (!p.ok) throw new Error(p.code);
  const a = await t.answer({ id: p.tariff.id, partnerId: row.id, side: "us", author: "Мы", answer: "accept", validFrom: new Date() });
  if (!a.ok) throw new Error(a.code);
  return row.id;
}
async function rule(patch: Partial<PriceRule>): Promise<void> {
  const r = createRules(priceStore()!);
  const { id: _i, version, validFrom: _f, author: _a, note: _n, reverts: _r, ...old } = (await r.live("center", "KZ", "standard"))! as unknown as PriceRule & Record<string, unknown> & { version: number };
  const done = await r.publish({ rule: { ...(old as unknown as PriceRule), ...patch }, after: version, validFrom: new Date(), author: "Мы" });
  if (!done.ok) throw new Error(done.code);
}

describe("цена пакета", () => {
  it("стартовый режим — фиксированный: те же цены, что в прайсе центра", async () => {
    expect(await now()).toEqual({ print: [PRINT], set: [SET] });
    expect(await packagePages()).toBe(160);
  });

  it("«По тарифу»: 13 200 + 2 200 + 1 750 + прибыль 9 200 → 27 900, комплект — плюс 5 000", async () => {
    await partner(13_200);
    await rule({ mode: "tariff" });
    expect(await now()).toEqual({ print: [PRINT], set: [SET] });
  });

  it("печать подорожала — пакет дороже; остальной прайс центра не меняется", async () => {
    await partner(21_200);
    await rule({ mode: "tariff" });
    const rows = await packageRows(A, base);
    const print = of(rows, "center.print")[0]!;
    expect(print).toBeGreaterThan(PRINT);
    expect(print % 1_000).toBe(900);
    expect(of(rows, "center.set")).toEqual([print + 5_000]);
    const rest = (r: readonly Row[]) => r.filter((x) => !/^center\.(print|set)$/.test(x.sku));
    expect(rest(rows)).toEqual(rest(base));
  });

  it("печать закрыли или партнёр на паузе — печать и комплект не продаём, цифровые книги продаём", async () => {
    const id = await partner(13_200);
    await rule({ mode: "tariff" });
    printMemory().print_partners.find((p) => p.id === id)!.status = "paused";
    expect(await now()).toEqual({ print: [], set: [] });
    expect(await now(contract("center.print", 26_900))).toEqual({ print: [], set: [] });
    expect(of(await packageRows(A, base), "center.book")).toHaveLength(1);
    await rule({ mode: "closed" });
    expect(await now()).toEqual({ print: [], set: [] });
  });

  it("флаг выключен — прайс тот же до строчки", async () => {
    await rule({ mode: "closed" });
    vi.stubEnv("FLAGS_ON", "centers_v1");
    expect(await packageRows(A, base)).toBe(base);
  });
});

describe("цена по договору", () => {
  it("подходит — сильнее общей; ниже наименьшей прибыли — не продаём, общей ценой не подменяем, команде одно письмо", async () => {
    await partner(13_200);
    expect(await now(contract("center.print", 25_900))).toEqual({ print: [25_900], set: [SET] });
    expect(alerts).toEqual([]);
    const org = `c${randomUUID().slice(0, 8)}`;
    // 13 200 + 2 200 + 1 750 = 17 150 себестоимости: с 22 900 после сборов остаётся меньше 5 000
    expect(await now(contract("center.print", 22_900), org)).toEqual({ print: [], set: [SET] });
    expect(await now(contract("center.print", 22_900), org)).toEqual({ print: [], set: [SET] });
    await vi.waitFor(() => expect(alerts).toHaveLength(1));
    expect(alerts[0]).toContain(org);
    expect(alerts[0]).not.toMatch(/22.?900|17.?150|₸/); // без сумм
  });

  it("комплект проверяем без аудиокниги: прибыль с неё — отдельные деньги", async () => {
    await partner(13_200);
    expect((await now(contract("center.set", 30_900))).set).toEqual([30_900]);
    expect((await now(contract("center.set", 27_900), `c${randomUUID().slice(0, 8)}`)).set).toEqual([]);
  });
});

describe("счёт — снимок", () => {
  it("цена поменялась: выставленный счёт и купленные единицы прежние, новый счёт — по новой цене", async () => {
    for (const k of ["__centerMemory", "__centerMoneyMemory"]) delete (globalThis as Record<string, unknown>)[k];
    const money = memoryMoneyStore()!;
    const org = { id: A, billing: "balance" as const };
    const team = { kind: "support" as const, ref: null };
    const issue = (seen: number) => issueInvoice(org, { order: { print: 2 }, seen, key: randomUUID(), by: null, title: (k) => k }, team);
    const was = await issue(2 * PRINT);
    expect(was).toMatchObject({ r: "issued", invoice: { total_kzt: 2 * PRINT } });

    await partner(21_200);
    await rule({ mode: "tariff" });
    const price = (await centerPrices(A))!.find((i) => i.key === "print")!.tiers[0]!.amountKzt;
    expect(price).toBeGreaterThan(PRINT);
    expect((await issue(2 * PRINT)).r).toBe("changed"); // на экране была старая цена — счёт не делаем
    expect(await issue(2 * price)).toMatchObject({ r: "issued", invoice: { total_kzt: 2 * price } });

    const kept = (await money.invoices(A)).find((i) => i.id === was.invoice!.id)!;
    expect(kept).toMatchObject({ total_kzt: 2 * PRINT, status: "issued" });
    await money.payInvoice(kept.id, null, team);
    expect((await money.balance(A)).find((b) => b.unit === "print")).toMatchObject({ available: 2 });
  });
});
