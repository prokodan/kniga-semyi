// А2 (флаг centers_v1): семьям всех центров печать −15 % — цену считает сервер, клиент о скидке не просит. Путь — как у людей:
// POST /api/checkout. Флаг выключен — цены прежние; не узнали, чья семья, — оплата идёт без скидки. Денег нет, провайдер — демо.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { name, value: jar.get(name)! } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.9" }),
}));

import { POST as checkout } from "@/app/api/checkout/route";
import { POST as createFamily } from "@/app/api/families/route";
import { centerPrintOf } from "@/lib/centers/print-price";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { memoryCenterStore } from "@/lib/db/centers";
import { communityStore } from "@/lib/db/community";
import { recheckOrder, serverPayments } from "./server";

const FULL = 39_900;
const LESS = 33_915;
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  jar.clear();
  jar.set("ks_dev", crypto.randomUUID());
  vi.stubEnv("FLAGS_ON", "payments_v2,price_recheck,centers_v1");
  vi.stubEnv("PAY_DEMO_FLOW", "redirect");
});

async function family(): Promise<{ familyId: string; token: string }> {
  const form = new FormData();
  form.set("name", "Книга семьи");
  form.set("storytellerName", "Рассказчик");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  expect(res.status).toBe(201);
  return (await res.json()) as { familyId: string; token: string };
}
async function order(b: { token: string }, plan = "print-1") {
  const res = await checkout(new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": b.token }, body: JSON.stringify({ plan, idempotencyKey: crypto.randomUUID(), delivery: { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Алматы, улица Примерная, 1" } }) }));
  return (await res.json()) as { orderId: string; amountKzt: number };
}
const kiosk = (id: string) => void Object.assign((getFamilyStore() as MemoryFamilyStore).families.get(id)!, { source: "kiosk" });

describe("печать семьям центров −15 %", () => {
  it("семья АКНЦ — и с планшета, и по старой ссылке; обычная семья — полная цена; цифра без скидки", async () => {
    const [byLink, byKiosk, plain] = [await family(), await family(), await family()];
    await communityStore()!.linkOrg(byLink.familyId, "akcc");
    kiosk(byKiosk.familyId);
    expect([(await order(byLink)).amountKzt, (await order(byKiosk)).amountKzt, (await order(plain)).amountKzt]).toEqual([LESS, LESS, FULL]);
    expect((await order(byLink, "digital-2")).amountKzt).toBe(14_900);
    const row = (await serverPayments().store.ordersOf(byLink.familyId)).find((o) => o.amount_kzt === LESS)!;
    expect(row.discount_rule).toBe("center_print:aknc");
  });

  it("книга другого центра — тоже; отвязали до оплаты — пересчёт покажет прежнюю цену", async () => {
    const b = await family();
    const center = memoryCenterStore()!;
    center.addOrg({ id: "cprint00000001", name: "Другой центр", billing: "free" });
    vi.spyOn(center, "cameFrom").mockResolvedValue("cprint00000001");
    const o = await order(b);
    expect(o.amountKzt).toBe(LESS);
    const p = serverPayments();
    const row = (await p.getStatus(o.orderId))!;
    expect(await recheckOrder(p, row)).toBeNull();
    vi.mocked(center.cameFrom).mockResolvedValue(null);
    expect(await recheckOrder(p, row)).toMatchObject({ wasKzt: LESS, nowKzt: FULL });
  });

  it("не прочиталось, чья семья, — платят полную цену, оплата не стоит; пересчёт готовый заказ не трогает", async () => {
    const b = await family();
    kiosk(b.familyId);
    const o = await order(b);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(memoryCenterStore()!, "cameFrom").mockRejectedValue(new Error("нет базы"));
    const p = serverPayments();
    expect(await recheckOrder(p, (await p.getStatus(o.orderId))!)).toBeNull();
    expect((await p.preview({ familyId: b.familyId, items: [{ sku: "book.print.standard" }] })).amountKzt).toBe(FULL);
  });

  it("флаг выключен — хранилище центров не читаем, цена прежняя", async () => {
    const b = await family();
    kiosk(b.familyId);
    const asked = vi.spyOn(memoryCenterStore()!, "cameFrom");
    vi.stubEnv("FLAGS_ON", "payments_v2,price_recheck");
    expect((await order(b)).amountKzt).toBe(FULL);
    expect(await centerPrintOf(b.familyId)).toBeNull();
    expect(asked).not.toHaveBeenCalled();
  });
});
