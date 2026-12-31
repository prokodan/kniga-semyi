// П7 (#2168): что именно видно на экранах и в файлах расчётов. Главное — типография не видит ни нашей прибыли, ни цены семьи, ни чужих заказов.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { say, WORDS } from "@/components/print-settle/words";
import { csvFile } from "@/lib/centers/stats";
import { LOCALES } from "@/lib/i18n/locales";
import type { Surcharge } from "./index";
import { moneyLines, settleMonths } from "./month";
import { moneyRows, monthName, partnerRows, payoutRows, sumIn } from "./show";
import { parseAmount, type SaleLine, type SettleLine } from "./store";

const FEB = new Date("2027-02-03T06:00:00Z");
const line = (o: Partial<SettleLine> = {}): SettleLine => ({ id: "o1", number: 41, partnerId: "p1", country: "KZ", kind: "standard", copies: 2, pages: 120, sum: 15_400, currency: "KZT", reprints: 0, status: "sent", sentAt: "2027-01-10T20:00:00Z", ...o });
const charge = (o: Partial<Surcharge> = {}): Surcharge => ({ id: "s1", printOrderId: "o1", partnerId: "p1", amount: 2_000, currency: "KZT", reason: "Плотная бумага", status: "accepted", createdAt: "2027-01-05T06:00:00Z", amountKzt: 2_000, ...o });
const words = { head: ["месяц"], kind: (k: string) => k, status: (s: string) => s };
const rows = (lines: SettleLine[], charges: Surcharge[]) => partnerRows(lines, charges, settleMonths(lines, charges, [], FEB), words);

describe("файл типографии", () => {
  it("строка на заказ: день по Алматы, доплата рядом с причиной, итог вместе", () => {
    expect(rows([line()], [charge(), charge({ id: "s2", amount: 500.5, reason: "Срочно" })])[1]).toEqual(["2027-01", 41, "2027-01-11", "standard", 2, 120, 15_400, 2_500.5, 17_900.5, "KZT", "Плотная бумага; Срочно", "closed"]);
  });

  it("чужая, отклонённая и ждущая ответа доплата в файл не попадает", () => {
    const r = rows([line()], [charge({ partnerId: "p2" }), charge({ id: "s2", status: "declined" }), charge({ id: "s3", status: "asked" })]);
    expect(r).toHaveLength(2);
    expect(r[1]!.slice(7, 9)).toEqual([0, 15_400]);
  });

  it("доплата в другой валюте — своей строкой: разные деньги не складываем", () => {
    const r = rows([line({ currency: "USD", sum: 30 })], [charge()]);
    expect(r.slice(1).map((x) => [x[1], x[4], x[6], x[7], x[8], x[9]])).toEqual([[41, 2, 30, 0, 30, "USD"], [41, "", 0, 2_000, 2_000, "KZT"]]);
  });

  it("сумму не посчитали — ячейка пустая, а не ноль", () => {
    expect(rows([line({ sum: null })], [])[1]![6]).toBe("");
  });

  it("причина с формулой остаётся текстом", () => {
    const text = csvFile(rows([line()], [charge({ reason: '=HYPERLINK("http://x")' })]), ";");
    expect(text).not.toMatch(/(^|[;"\n])=/);
    expect(text).toContain("HYPERLINK");
  });
});

describe("файлы команды", () => {
  const names = new Map([["p1", "Тестовая типография"]]);
  const sale = (o: Partial<SaleLine> = {}): SaleLine =>
    ({ id: "o1", number: 41, source: "family", kind: "standard", copies: 1, status: "sent", partnerId: "p1", createdAt: "2027-01-05T06:00:00Z", refundKzt: 0, money: { priceKzt: 33_900, discountKzt: 3_390, costKzt: 15_400, profitKzt: 15_110 }, ...o }) as SaleLine;

  it("деньги по заказам; без расчёта — пусто, без типографии — «печатаем сами»", () => {
    const r = moneyRows(moneyLines([sale({ refundKzt: 1_000 }), sale({ id: "o2", number: 42, source: "center", partnerId: null, money: null })], [charge()]), names);
    expect(r[1]).toEqual(["2027-01", 42, "центр", "Стандарт", 1, "печатаем сами", "", "", 0, "", ""]);
    expect(r[2]).toEqual(["2027-01", 41, "семья", "Стандарт", 1, "Тестовая типография", 29_510, 15_400, 2_000, 1_000, 12_110]);
  });

  it("месяцы типографий: к выплате вместе с доплатами", () => {
    expect(payoutRows(settleMonths([line()], [charge()], [], FEB), names)[1]).toEqual(["2027-01", "Тестовая типография", 1, 2, 15_400, 2_000, 17_400, "KZT", "ждёт оплаты", ""]);
  });
});

describe("суммы и слова", () => {
  it("сумма из формы: пробелы и запятая — можно, мусор — нет", () => {
    expect([parseAmount("2 000"), parseAmount("2 000"), parseAmount("12,50"), parseAmount("0.5")]).toEqual([2_000, 2_000, 12.5, 0.5]);
    for (const v of ["", "-5", "1e5", "2.000.000", "сто", "=1+1"]) expect(parseAmount(v), v).toBeNull();
  });

  it("месяц и деньги — на языке экрана; незнакомая валюта не роняет страницу", () => {
    expect(monthName("2027-01", "ru")).toContain("январь");
    expect(monthName("2027-01", "en")).toBe("January 2027");
    expect(sumIn(15_400, "KZT", "ru").replace(/\s/g, "")).toBe("15400₸");
    expect(sumIn(5, "??", "ru")).toBe("5 ??");
  });

  it("слова есть на шести языках, подстановки одни и те же", () => {
    const holes = (v: string) => [...v.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const [key, w] of Object.entries(WORDS)) {
      for (const l of LOCALES) {
        expect(w[l], `${key}.${l}`).toBeTruthy();
        expect(holes(w[l]), `${key}.${l}`).toEqual(holes(w.ru));
      }
    }
    expect(say("en")("paid", { date: "2 Feb" })).toBe("Paid on 2 Feb");
  });
});

describe("типографии — только её деньги", () => {
  const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
  it("экран, файл и блок доплаты не берут ни наших денег, ни имён других партнёров", () => {
    // admin.tsx и AdminOrder.tsx — экраны команды, остальное видит типография
    const mine = [...files("app/print/money"), ...files("components/print-settle").filter((f) => !/admin(Order)?\.tsx$/i.test(f))];
    expect(mine.length).toBeGreaterThan(4);
    for (const f of mine) expect(readFileSync(f, "utf8"), f).not.toMatch(/amountKzt|profit|costKzt|revenue|moneyLines|moneyRows|payoutRows|\.money\(|\.names\(|print-settle\/admin|months\(\)|surcharges\(\{\}\)/i);
  });
});
