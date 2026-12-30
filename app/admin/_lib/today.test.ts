// 3А: «Сегодня» — счётчики по правам; непрочитанный источник говорит об этом, а не показывает ноль.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const box = vi.hoisted(() => ({ refunds: 2, broken: false }));
const calls = vi.hoisted(() => [] as string[]);
vi.mock("@/lib/flags", () => ({ flag: () => true }));
vi.mock("@/lib/community/server", () => ({
  communityOn: () => true,
  listFeedback: async () => (calls.push("feedback"), [{ created_at: "2026-12-24T00:00:00Z" }, { created_at: "2026-11-01T00:00:00Z" }]),
}));
vi.mock("@/lib/db/cabinet", () => ({
  cabinetStore: () => ({
    refundRequests: async () => {
      calls.push("refunds");
      if (box.broken) throw new Error("db down");
      return Array(box.refunds).fill({});
    },
    scheduledDeletions: async () => [],
  }),
}));
vi.mock("@/lib/db/centers/care", () => ({ requireCareStore: () => ({ teamPrints: async (s: string) => (s === "new" ? [{}] : []), teamTickets: async () => [{}, {}, {}] }) }));
vi.mock("@/lib/db/centers/desk", () => ({ requireDeskStore: () => ({ allOrgs: async () => [{ status: "review" }, { status: "active" }] }) }));
vi.mock("@/lib/payments/delivery-server", () => ({ printQueueWithDeliveries: async () => ({ orders: [{ s: "ordered" }, { s: "shipped" }] }) }));
vi.mock("@/lib/payments/print", () => ({ printStatusOf: (o: { s: string }) => o.s }));
vi.mock("@/lib/payments/server", () => ({ paymentsV2: () => true, serverPayments: () => ({ store: {} }) }));
vi.mock("../languages/_lib/data", () => ({ overview: async () => (calls.push("languages"), { waiting: 4 }) }));
vi.mock("../quality/changes/_lib/store", () => ({ loadProposals: async () => ({ proposals: [{}] }) }));
vi.mock("../rod-requests/_lib/load", () => ({ loadRequests: async () => ({ rows: [{ state: "new" }, { state: "closed" }], broken: [] }) }));

const { loadToday } = await import("./today");
const NONE = { manage: false, lab: false, ai: false, staff: false, access: false, platform: false, centers: true, rod: true, messages: true, review: true, quality: true, emailChange: true, print: true, printPartners: true, printMoney: true, tools: true };
const NOW = new Date("2026-12-25T06:00:00Z");

beforeEach(() => {
  box.broken = false;
  calls.length = 0;
});

describe("«Сегодня»", () => {
  it("оператор: деньги, печать, просьбы, центры, сообщения за 7 дней; пустое — в конце; решений по языкам нет", async () => {
    const rows = await loadToday({ ...NONE, manage: true }, NOW);
    expect(rows.map((r) => [r.key, r.count])).toEqual([
      ["refunds", 2],
      ["print", 2],
      ["rod", 1],
      ["orgs", 1],
      ["tickets", 3],
      ["feedback", 1],
      ["deletions", 0],
    ]);
    expect(calls).not.toContain("languages");
  });

  it("лаборатория: сообщения семей и деньги даже не читаем", async () => {
    expect(await loadToday({ ...NONE, lab: true, ai: true }, NOW)).toEqual([]);
    expect(calls).toEqual([]);
  });

  it("суперадмин видит решения по языкам и правки к выпуску", async () => {
    const rows = await loadToday({ ...NONE, manage: true, lab: true, platform: true }, NOW);
    expect(rows.find((r) => r.key === "languages")?.count).toBe(4);
    expect(rows.find((r) => r.key === "changes")?.count).toBe(1);
  });

  it("источник не прочитался — null, остальные на месте", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    box.broken = true;
    const rows = await loadToday({ ...NONE, manage: true }, NOW);
    expect(rows.find((r) => r.key === "refunds")?.count).toBeNull();
    expect(rows.find((r) => r.key === "tickets")?.count).toBe(3);
    log.mockRestore();
  });
});
