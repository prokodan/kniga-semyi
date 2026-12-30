// П2: форма тарифа — цифры, ступени, НДС, дата начала.
import { describe, expect, it } from "vitest";
import type { TariffTerms } from "../price/settings";
import { readCalc, readMoney, readStart, readTerms } from "./tariff-form";

const PAGES = { shape: "pages", base: "6 500", included: "100", bw: "20", color: "60", photo: "90", runFrom0: "5", runOff0: "7,5", packaging: "300", delivery: "1 500", lead: "7", minPages: "24", maxPages: "400", vat: "none" };
const read = (f: Record<string, string>, o: { currency?: string; base?: TariffTerms | null } = {}) => readTerms((k) => f[k] ?? "", { currency: o.currency ?? "KZT", base: o.base ?? null });

describe("форма тарифа", () => {
  it("за книгу и страницы: пробелы, проценты с запятой", () => {
    const r = read(PAGES);
    expect(r).toEqual({
      ok: true,
      terms: {
        currency: "KZT", vatIncluded: false, vatBp: 0, leadDays: 7, minPages: 24, maxPages: 400,
        body: { shape: "pages", base: 6500, includedPages: 100, extraBw: 20, extraColor: 60, photoPage: 90, runDiscounts: [{ from: 5, bp: 750 }], packaging: 300, delivery: [{ zone: "main", price: 1500 }] },
      },
    });
  });

  it("ступени по возрастанию, последняя закрывает самую толстую книгу; пустые строки не мешают", () => {
    const s = { ...PAGES, shape: "steps", upTo0: "100", price0: "6000", upTo2: "400", price2: "9000" };
    const r = read(s);
    expect(r.ok && r.terms.body.shape === "steps" && r.terms.body.steps).toEqual([{ upTo: 100, price: 6000 }, { upTo: 400, price: 9000 }]);
    for (const bad of [{ upTo2: "300" }, { upTo2: "90" }, { price2: "" }, { upTo0: "", price0: "", upTo2: "", price2: "" }]) expect(read({ ...s, ...bad })).toEqual({ ok: false, field: "steps" });
  });

  it("ошибка называет своё поле", () => {
    const cases: [Record<string, string>, string][] = [
      [{ lead: "0" }, "lead"], [{ minPages: "500" }, "pages"], [{ base: "0" }, "base"], [{ base: "12,5" }, "base"], [{ included: "" }, "included"], [{ bw: "-1" }, "bw"],
      [{ color: "x" }, "color"], [{ photo: "" }, "photo"], [{ packaging: "" }, "packaging"], [{ delivery: "" }, "delivery"], [{ runFrom0: "1" }, "runs"], [{ runOff0: "" }, "runs"],
      [{ runOff0: "95" }, "runs"], [{ vat: "in" }, "vat"], [{ vat: "top", vatPct: "0" }, "vat"], [{ vat: "" }, "vat"],
    ];
    for (const [f, field] of cases) expect(read({ ...PAGES, ...f }), JSON.stringify(f)).toEqual({ ok: false, field });
  });

  it("НДС: в цене и сверху; другая валюта — с копейками; чужие зоны доставки не теряются", () => {
    const base = read(PAGES);
    if (!base.ok) throw new Error("base");
    const zones = { ...base.terms, body: { ...base.terms.body, delivery: [{ zone: "main", price: 1 }, { zone: "far", price: 9 }] } } as TariffTerms;
    const r = read({ ...PAGES, vat: "top", vatPct: "12", bw: "0,15" }, { currency: "USD", base: zones });
    expect(r).toMatchObject({ ok: true, terms: { currency: "USD", vatIncluded: false, vatBp: 1200, body: { extraBw: 0.15, delivery: [{ zone: "main", price: 1500 }, { zone: "far", price: 9 }] } } });
    expect(read({ ...PAGES, vat: "in", vatPct: "12" })).toMatchObject({ ok: true, terms: { vatIncluded: true, vatBp: 1200 } });
  });

  it("деньги: пусто — не ноль, у тенге копеек нет", () => {
    expect(readMoney("", "KZT")).toBeNaN();
    expect(readMoney("1 250,50", "USD")).toBe(1250.5);
    expect(readMoney("1250.5", "KZT")).toBeNaN();
    expect(readMoney("1e5", "USD")).toBeNaN();
  });

  it("калькулятор и дата начала", () => {
    const calc = (f: Record<string, string>) => readCalc((k) => f[k] ?? "", 20);
    expect(calc({ bw: "80", photo: "12", copies: "3" })).toEqual({ pages: { total: 92, bw: 80, color: 0, photo: 12, blank: 0 }, copies: 3 });
    for (const f of [{}, { bw: "x" }, { bw: "80", copies: "21" }, { bw: "80", copies: "0" }]) expect(calc(f as Record<string, string>)).toBeNull();
    const now = new Date("2026-12-30T20:00:00Z"); // в Алматы уже 31-е
    expect(readStart("2026-12-31", now)).toEqual(now);
    expect(readStart("2026-12-30", now)).toBeNull();
    expect(readStart("2027-01-02", now)?.toISOString()).toBe("2027-01-01T19:00:00.000Z");
    for (const v of ["", "2029-01-01", "02.01.2027", "2027-13-01"]) expect(readStart(v, now)).toBeNull();
  });
});
