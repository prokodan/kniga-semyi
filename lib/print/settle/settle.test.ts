// П7 (#2168): арифметика расчётов и сроки — без базы. Хранилище (память и Kysely) — lib/db/print/settle/settle.test.ts.
import { describe, expect, it } from "vitest";
import type { SettleMonth, Surcharge } from "./index";
import { debts, moneyLines, moneyMonths, monthOf, payable, settleMonths, toPay } from "./month";
import { askInput, type DueOrder, type SaleLine, type SettleLine } from "./store";
import { overdue } from "./terms";

const JAN = new Date("2027-01-20T06:00:00Z");
const FEB = new Date("2027-02-03T06:00:00Z");
let n = 0;
const line = (o: Partial<SettleLine> = {}): SettleLine => ({ id: `o${++n}`, number: n, partnerId: "p1", country: "KZ", kind: "standard", copies: 1, pages: 120, sum: 15_400, currency: "KZT", reprints: 0, status: "sent", sentAt: "2027-01-10T06:00:00Z", ...o });
const charge = (l: Pick<SettleLine, "id" | "partnerId">, o: Partial<Surcharge> = {}): Surcharge => ({ id: `s${++n}`, printOrderId: l.id, partnerId: l.partnerId, amount: 2_000, currency: "KZT", reason: "Плотная бумага", status: "accepted", createdAt: "2027-01-05T06:00:00Z", amountKzt: 2_000, ...o });

describe("месяц с партнёром", () => {
  it("месяц — по Алматы: вечер 31 января по UTC — уже февраль", () => {
    expect(monthOf("2027-01-31T18:59:59Z")).toBe("2027-01");
    expect(monthOf("2027-01-31T19:00:00Z")).toBe("2027-02");
  });

  it("тиражи и доплаты — отдельно, к выплате — вместе; валюты не складываются", () => {
    const a = line({ copies: 3, sum: 40_000 });
    const b = line({ currency: "USD", sum: 32.1 });
    const c = line({ currency: "USD", sum: 0.2 });
    const m = settleMonths([a, b, c], [charge(a)], [], JAN);
    expect(m).toMatchObject([
      { currency: "KZT", orders: 1, copies: 3, sum: 40_000, surcharges: 2_000, status: "open", paidAt: null },
      { currency: "USD", orders: 2, copies: 2, sum: 32.3, surcharges: 0 },
    ]);
    expect(toPay(m[0]!)).toBe(42_000);
  });

  it("брак и перепечатка: заказ один раз, в месяце первой отправки; книга в браке видна", () => {
    const l = line({ status: "defect", reprints: 1 });
    expect(settleMonths([l], [], [], FEB)).toMatchObject([{ month: "2027-01", orders: 1, sum: 15_400, defects: 1, status: "closed" }]);
  });

  it("просьба без ответа и чужая доплата в сумму не входят", () => {
    const l = line();
    const m = settleMonths([l], [charge(l, { status: "asked" }), charge(l, { status: "declined" }), charge(l, { partnerId: "p2" })], [], FEB);
    expect(m).toMatchObject([{ surcharges: 0, asked: 1 }]);
  });

  it("«оплачено» — только за законченный месяц, где есть что платить и нет просьб без ответа", () => {
    const l = line();
    const id = { partnerId: "p1", month: "2027-01", currency: "KZT" };
    expect(payable(settleMonths([l], [], [], JAN), id)).toBeNull();
    expect(payable(settleMonths([l], [], [], FEB), id)).toMatchObject({ sum: 15_400 });
    expect(payable(settleMonths([l], [charge(l, { status: "asked" })], [], FEB), id)).toBeNull();
    expect(payable(settleMonths([line({ sum: null })], [], [], FEB), id)).toBeNull();
    expect(payable(settleMonths([l], [], [], FEB), { ...id, month: "2026-12" })).toBeNull();
  });

  it("оплаченный месяц заморожен и из долга выпадает", () => {
    const paid: SettleMonth = { partnerId: "p1", month: "2027-01", currency: "KZT", orders: 1, copies: 1, sum: 10_000, surcharges: 0, status: "paid", paidAt: "2027-02-02T00:00:00Z" };
    const m = settleMonths([line(), line({ sentAt: "2027-02-01T06:00:00Z", sum: 7_000 })], [], [paid], FEB);
    expect(m.map((x) => [x.month, x.sum, x.status])).toEqual([["2027-02", 7_000, "open"], ["2027-01", 10_000, "paid"]]);
    expect(debts(m)).toEqual([{ partnerId: "p1", currency: "KZT", sum: 7_000 }]);
  });
});

describe("наши деньги", () => {
  const sale = (o: Partial<SaleLine> = {}): SaleLine => ({ id: `z${++n}`, number: n, source: "family", kind: "standard", copies: 1, status: "sent", partnerId: "p1", createdAt: "2027-01-10T06:00:00Z", money: { priceKzt: 33_900, discountKzt: 0, costKzt: 17_150, profitKzt: 14_886 }, refundKzt: 0, ...o });

  it("доплата партнёру и возврат семье уменьшают прибыль; отменённый заказ не входит", () => {
    const a = sale();
    const b = sale({ refundKzt: 33_900, status: "defect" });
    const lines = moneyLines([a, b, sale({ status: "cancelled" })], [charge({ id: a.id, partnerId: "p1" }), charge({ id: a.id, partnerId: "p1" }, { status: "asked" })]);
    expect(lines).toHaveLength(2);
    expect(lines.find((l) => l.id === a.id)).toMatchObject({ revenueKzt: 33_900, surchargeKzt: 2_000, profitKzt: 12_886 });
    expect(lines.find((l) => l.id === b.id)).toMatchObject({ revenueKzt: 0, profitKzt: -19_014 });
    expect(moneyMonths(lines)).toMatchObject([{ month: "2027-01", orders: 2, revenueKzt: 33_900, costKzt: 34_300, surchargeKzt: 2_000, refundKzt: 33_900, profitKzt: -6_128 }]);
  });

  it("книга из пакета центра — без сумм, но в счёте", () => {
    expect(moneyMonths(moneyLines([sale({ source: "center", money: null })], []))).toMatchObject([{ orders: 1, revenueKzt: 0, noMoney: 1 }]);
  });
});

describe("сроки", () => {
  const due = (o: Partial<DueOrder>): DueOrder => ({ id: "o", number: 1, partnerId: "p1", status: "new", assignedAt: null, readyAt: null, dueAt: null, ...o });
  const kinds = (o: Partial<DueOrder>, now: string) => overdue(due(o), new Date(now)).map((w) => w.kind);

  it("24 рабочих часа идут мимо выходных: отдали в пятницу в 15:00 — предупреждаем после понедельника 15:00", () => {
    const o = { assignedAt: "2027-01-15T10:00:00Z" }; // пятница, 15:00 в Алматы
    expect(kinds(o, "2027-01-17T10:00:00Z")).toEqual([]);
    expect(kinds(o, "2027-01-18T09:59:00Z")).toEqual([]);
    expect(kinds(o, "2027-01-18T10:01:00Z")).toEqual(["not_accepted"]);
    expect(kinds({ ...o, status: "accepted" }, "2027-01-18T10:01:00Z")).toEqual([]);
  });

  it("срок изготовления: пока книга не ушла; отправленная не просрочена", () => {
    const o = { dueAt: "2027-01-20T18:59:59Z" };
    expect(kinds({ ...o, status: "printing" }, "2027-01-20T18:00:00Z")).toEqual([]);
    for (const status of ["accepted", "file_problem", "printing", "defect"] as const) expect(kinds({ ...o, status }, "2027-01-20T19:00:00Z")).toEqual(["late"]);
    expect(kinds({ ...o, status: "sent" }, "2027-01-25T00:00:00Z")).toEqual([]);
  });

  it("два дня после «Готов» без трек-номера; срок и номер — два разных предупреждения", () => {
    const o = { status: "ready", readyAt: "2027-01-18T08:00:00Z", dueAt: "2027-01-19T18:59:59Z" } as const;
    expect(kinds(o, "2027-01-20T07:59:00Z")).toEqual(["late"]);
    expect(kinds(o, "2027-01-20T08:01:00Z")).toEqual(["late", "no_tracking"]);
  });
});

it("просьба о доплате: сумма и причина обязательны, у тенге нет копеек", () => {
  expect(askInput(1_500.4, "  Плотная бумага ", "KZT")).toEqual({ amount: 1_500, reason: "Плотная бумага" });
  expect(askInput(12.345, "x", "USD")).toEqual({ amount: 12.35, reason: "x" });
  for (const [a, r] of [[0, "x"], [-5, "x"], [Number.NaN, "x"], [0.3, "x"], [1e12, "x"], [100, "  "]] as const) expect(askInput(a, r, "KZT")).toBeNull();
});
