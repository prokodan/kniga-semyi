// S3a: заказ «Сказки» — один на семью в минуту, даже если двойное нажатие пришло на два экземпляра сервера
// (замок buying живёт в памяти процесса; общий — ключ идемпотентности заказа в базе).
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { defaultPriceBook } from "@/lib/payments/catalog";
import { createDemoProvider } from "@/lib/payments/providers/demo";
import { createPayments } from "@/lib/payments/service";
import { MemoryPaymentsStore } from "@/lib/payments/store";
import { tale2OrderKey } from "./access";

const FAM = "22222222-2222-4222-8222-222222222222";

describe("tale2OrderKey", () => {
  it("та же семья в ту же минуту — тот же ключ; другая минута или семья — другой", () => {
    const t = new Date("2026-12-10T12:00:10Z");
    expect(tale2OrderKey(FAM, t)).toBe(tale2OrderKey(FAM, new Date("2026-12-10T12:00:59Z")));
    expect(tale2OrderKey(FAM, t)).not.toBe(tale2OrderKey(FAM, new Date("2026-12-10T12:01:00Z")));
    expect(tale2OrderKey(FAM, t)).not.toBe(tale2OrderKey("33333333-3333-4333-8333-333333333333", t));
  });

  it("два одновременных заказа с ключом минуты — один заказ", async () => {
    const store = new MemoryPaymentsStore();
    const demo = createDemoProvider({ secret: "s", flow: "redirect", payPageUrl: () => "/pay" });
    const p = createPayments({ store, providers: { demo }, defaultProvider: "demo", priceBook: async () => defaultPriceBook() });
    const t = new Date();
    const [a, b] = await Promise.all([0, 1].map(() => p.createOrder({ familyId: FAM, items: [{ sku: "extra.tale2" }], idempotencyKey: tale2OrderKey(FAM, t) })));
    expect(a!.order.id).toBe(b!.order.id);
    expect(a!.order.amount_kzt).toBe(6_900);
  });
});
