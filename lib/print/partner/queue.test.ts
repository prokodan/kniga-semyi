// П2: список заказов типографии — адрес страницы, сроки, просроченные сверху, история без чужих имён и причин.
import { describe, expect, it } from "vitest";
import type { PartnerOrder, PrintOrderEvent } from "../orders";
import { deadlineOf, dueBefore, historyFor, lateFirst, queueFilter, readQueue } from "./queue";

const now = new Date("2026-12-30T20:00:00Z"); // в Алматы 31 декабря, 01:00
const P = "11111111-1111-4111-8111-111111111111";
const order = (o: Partial<PartnerOrder>): PartnerOrder =>
  ({ id: "o", number: 1, status: "accepted", dueAt: null, assignedAt: null, readyAt: null, ...o }) as PartnerOrder;

describe("адрес списка", () => {
  it("вкладка, номер, срок; мусор не ломает", () => {
    expect(readQueue({})).toEqual({ tab: "new", number: null, badNumber: false, due: null, page: 1 });
    expect(readQueue({ tab: "work", due: "late", p: "3" })).toMatchObject({ tab: "work", due: "late", page: 3 });
    expect(readQueue({ n: " № 1 024 " })).toMatchObject({ number: 1024, badNumber: false });
    expect(readQueue({ n: "абв" })).toMatchObject({ number: null, badNumber: true });
    expect(readQueue({ tab: "чужая", p: "-4", due: "week" })).toMatchObject({ tab: "new", page: 1, due: null });
  });

  it("партнёр всегда из входа; номер ищем во всех вкладках", () => {
    expect(queueFilter(readQueue({ tab: "ready", n: "7", partner: "чужой" }), P, now)).toEqual({ partnerId: P, number: 7 });
    expect(queueFilter(readQueue({ tab: "work", due: "soon" }), P, now)).toMatchObject({ partnerId: P, statuses: ["accepted", "file_ok", "printing"], dueBefore: "2027-01-01T18:59:59.999Z" });
    expect(dueBefore("week", now)).toBe("2027-01-06T18:59:59.999Z");
  });
});

describe("сроки", () => {
  it("принять — 24 рабочих часа, напечатать — срок заказа, отправить — 2 дня", () => {
    expect(deadlineOf(order({ status: "accepted", dueAt: "2026-12-30T18:59:59Z" }), now)).toEqual({ what: "print", at: "2026-12-30T18:59:59Z", late: true });
    expect(deadlineOf(order({ status: "ready", readyAt: "2026-12-30T10:00:00Z" }), now)).toEqual({ what: "send", at: "2027-01-01T10:00:00.000Z", late: false });
    expect(deadlineOf(order({ status: "new", assignedAt: "2026-12-28T10:00:00Z" }), now)).toMatchObject({ what: "accept", late: true });
    for (const status of ["sent", "delivered", "declined", "cancelled"] as const) expect(deadlineOf(order({ status, dueAt: "2020-01-01T00:00:00Z" }), now)).toBeNull();
  });

  it("просроченные сверху, остальные в прежнем порядке", () => {
    const list = [order({ id: "a", dueAt: "2027-01-05T00:00:00Z" }), order({ id: "b" }), order({ id: "c", dueAt: "2026-12-01T00:00:00Z" })];
    expect(lateFirst(list, now).map((o) => o.id)).toEqual(["c", "a", "b"]);
  });
});

describe("история", () => {
  const e = (o: Partial<PrintOrderEvent>): PrintOrderEvent => ({ action: "accept", from: "new", to: "accepted", side: "partner", actor: "СЕКРЕТ", partnerId: P, reason: null, at: "2026-12-30T00:00:00Z", ...o });
  it("нет чужого партнёра, наших причин и ничьих имён", () => {
    const lines = historyFor(
      [
        e({ action: "create", to: "paid", side: "system" }),
        e({ partnerId: "другой", reason: "СЕКРЕТ" }),
        e({ action: "handover", to: "new", side: "us", reason: "СЕКРЕТ" }),
        e({ action: "defect", to: "defect", side: "us", reason: "Полосы на обложке" }),
        e({ action: "decline", to: "declined", reason: "Нет бумаги" }),
      ],
      P,
    );
    expect(lines.map((l) => [l.action, l.who, l.reason])).toEqual([["handover", "us", null], ["defect", "us", "Полосы на обложке"], ["decline", "you", "Нет бумаги"]]);
    expect(JSON.stringify(lines)).not.toContain("СЕКРЕТ");
  });
});
