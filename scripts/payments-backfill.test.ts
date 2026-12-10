// S1а, Р12: перенос demo_orders → orders + entitlements — план без сети и идемпотентная запись (на памяти).
import { describe, expect, it } from "vitest";
import { MemoryPaymentsStore } from "@/lib/payments/store";
import { planBackfill, planReport } from "./payments-backfill.plan";

const PAK = "c3dc4316-0000-4000-8000-000000000001";
const HAN = "a95cf79f-0000-4000-8000-000000000002";
const REAL = "dddddddd-0000-4000-8000-000000000003";
const row = (id: string, family_id: string, product: string, extras: string[], amount: number, is_demo: boolean) => ({
  id,
  family_id,
  product,
  extras,
  amount_kzt: amount,
  paid_at: "2026-12-01T10:00:00.000Z",
  created_at: "2026-12-01T09:59:00.000Z",
  is_demo,
});

const LEGACY = [
  row("10000000-0000-4000-8000-000000000001", PAK, "digital", ["plan:digital-2", "tale"], 21_800, true),
  row("10000000-0000-4000-8000-000000000002", HAN, "print", [], 39_900, true),
  row("10000000-0000-4000-8000-000000000003", HAN, "tale2", ["tale2"], 6_900, true),
  row("10000000-0000-4000-8000-000000000004", REAL, "lang", ["lang:kk"], 4_900, false),
  row("10000000-0000-4000-8000-000000000005", REAL, "unknown", [], 1, false),
];

describe("payments-backfill: план", () => {
  it("тариф и допы → SKU и права; демо-семьи — source demo, остальные — migration; неизвестное — пропуск", () => {
    const plan = planBackfill(LEGACY);
    expect(plan.map((p) => [p.familyShort, p.order.idempotency_key, p.grants.map((g) => `${g.sku}/${g.source}`)])).toEqual([
      ["c3dc4316", "legacy:10000000-0000-4000-8000-000000000001", ["book.digital.standard/demo", "extra.tale/demo"]],
      ["a95cf79f", "legacy:10000000-0000-4000-8000-000000000002", ["book.print.standard/demo"]],
      ["a95cf79f", "legacy:10000000-0000-4000-8000-000000000003", ["extra.tale2/demo"]],
      ["dddddddd", "legacy:10000000-0000-4000-8000-000000000004", ["extra.lang.kk/migration"]],
    ]);
    expect(plan[0]!.order).toMatchObject({ status: "paid", mode: "demo", provider: "demo", price_version: "legacy", amount_kzt: 21_800, paid_at: "2026-12-01T10:00:00.000Z" });
    expect(plan[0]!.order.items.map((l) => [l.sku, l.totalKzt])).toEqual([
      ["book.digital.standard", 21_800],
      ["extra.tale", 0],
    ]);
  });

  it("PB_FAMILIES — только указанные семьи (по началу id); отчёт без имён", () => {
    const plan = planBackfill(LEGACY, ["c3dc4316", "a95cf79f"]);
    expect(new Set(plan.map((p) => p.familyShort))).toEqual(new Set(["c3dc4316", "a95cf79f"]));
    const rep = planReport(plan).join("\n");
    expect(rep).toContain("заказов к переносу: 3, семей: 2, прав: 4");
    expect(rep).not.toMatch(/Пак|Хан/);
  });

  it("запись идемпотентна: второй прогон не создаёт заказов и прав", async () => {
    const store = new MemoryPaymentsStore();
    const apply = async () => {
      let created = 0;
      for (const p of planBackfill(LEGACY)) {
        const r = await store.insertOrder(p.order);
        if (r.created) created++;
        await store.grant(p.grants.map((g) => ({ ...g, order_id: r.order.id })));
      }
      return created;
    };
    expect(await apply()).toBe(4);
    expect(await apply()).toBe(0);
    expect(store.orders).toHaveLength(4);
    expect(store.entitlements).toHaveLength(5);
    expect(store.orders.every((o) => o.status === "paid")).toBe(true);
  });
});
