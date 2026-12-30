// 2А (#1910): печатную книгу не продаём, пока не знаем, кому и куда её отправить; данные лежат шифртекстом и стираются.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ get: () => undefined, getAll: () => [], set: () => undefined }) }));
import { POST as createFamily } from "../families/route";
import { POST as checkout } from "./route";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { memoryDeliveryStore } from "@/lib/db/payments/deliveries";
import { reissueOrder, reconcilePayments, serverPayments } from "@/lib/payments/server";
import { deliveryEditable, eraseDelivery, hasDelivery, printQueueWithDeliveries, readDelivery } from "@/lib/payments/delivery-server";

const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Казахстан, Алматы, улица Примерная, 1, кв. 2" };

async function newFamily() {
  const form = new FormData();
  form.set("name", "Книга семьи 2А");
  form.set("region", "KZ");
  form.set("storytellerName", "Бабушка Анна");
  form.set("birthYear", "1941");
  const res = await createFamily(new Request("http://localhost/api/families", { method: "POST", body: form }));
  return (await res.json()) as { token: string };
}
const pay = async (token: string, body: unknown) => {
  const res = await checkout(new Request("http://localhost/api/checkout", { method: "POST", headers: { "content-type": "application/json", "x-family-token": token }, body: JSON.stringify(body) }));
  return { status: res.status, data: (await res.json()) as { orderId: string; message?: string; status?: string } };
};
const order = async (id: string) => (await memoryPaymentsStore().getOrder(id))!;

beforeEach(() => {
  vi.stubEnv("FLAGS_ON", "payments_v2"); // печать по расчёту с макетом — lib/payments/print-pay.test.ts
  vi.stubEnv("ACCOUNT_KEY", "a".repeat(64));
  vi.stubEnv("AUTH_PEPPER", "b".repeat(64));
});
afterEach(() => vi.unstubAllEnvs());

describe("адрес до оплаты печати", () => {
  it("без адреса — 400 с подсказкой, заказ не создан", async () => {
    const { token } = await newFamily();
    const before = memoryPaymentsStore().orders.length;
    const r = await pay(token, { plan: "print-1" });
    expect(r.status).toBe(400);
    expect(r.data.message).toContain("куда отправить книгу");
    expect(memoryPaymentsStore().orders.length).toBe(before);
  });

  it("неполный адрес — тоже 400; расчёт и цифровая книга адреса не требуют", async () => {
    const { token } = await newFamily();
    for (const bad of [{ ...DELIVERY, phone: "12" }, { ...DELIVERY, address: " " }, { name: DELIVERY.name }]) expect((await pay(token, { plan: "print-1", delivery: bad })).status).toBe(400);
    expect((await pay(token, { plan: "print-1", preview: true })).status).toBe(200);
    expect((await pay(token, { plan: "digital-2" })).status).toBe(201);
  });

  it("с адресом — оплачено; в хранилище только шифртекст, прочитать можно только для своего заказа", async () => {
    const { token } = await newFamily();
    const r = await pay(token, { plan: "print-1", delivery: { ...DELIVERY, address: `  ${DELIVERY.address}\n` } });
    expect(r).toMatchObject({ status: 201, data: { status: "paid" } });
    const o = await order(r.data.orderId);
    const row = (await memoryDeliveryStore().get(o.id))!;
    for (const v of Object.values(DELIVERY)) expect(row.delivery_enc).not.toContain(v);
    expect(JSON.stringify(o)).not.toContain(DELIVERY.phone);
    expect(await readDelivery(o)).toEqual(DELIVERY);
    // шифртекст, переставленный в чужой заказ, не читается
    memoryDeliveryStore().rows.set("00000000-0000-4000-8000-000000000001", { ...row, order_id: "00000000-0000-4000-8000-000000000001" });
    expect(await readDelivery({ id: "00000000-0000-4000-8000-000000000001", family_id: o.family_id })).toBeNull();
    memoryDeliveryStore().rows.delete("00000000-0000-4000-8000-000000000001");
  });

  it("выкладка kz1 без общего индекса регионов: область «eu» — это её же база, шифруем её ключом", async () => {
    vi.stubEnv("DATA_REGION", "kz1");
    const { token } = await newFamily();
    const r = await pay(token, { plan: "print-1", delivery: DELIVERY });
    expect(r).toMatchObject({ status: 201, data: { status: "paid" } });
    const row = (await memoryDeliveryStore().get(r.data.orderId))!;
    for (const v of Object.values(DELIVERY)) expect(row.delivery_enc).not.toContain(v);
    expect(await readDelivery(await order(r.data.orderId))).toEqual(DELIVERY);
  });

  it("адрес не сохранился — оплата не начинается", async () => {
    const { token } = await newFamily();
    const put = vi.spyOn(memoryDeliveryStore(), "put").mockRejectedValueOnce(new Error("db"));
    const n = memoryPaymentsStore().orders.filter((o) => o.status === "paid").length;
    const r = await pay(token, { plan: "print-1", delivery: DELIVERY });
    expect(r.status).toBe(400);
    expect(r.data.message).toContain("Не получилось сохранить адрес");
    expect(memoryPaymentsStore().orders.filter((o) => o.status === "paid").length).toBe(n);
    put.mockRestore();
    // повтор той же кнопкой проходит
    expect((await pay(token, { plan: "print-1", delivery: DELIVERY })).data.status).toBe("paid");
  });

  it("без флага payments_v2 всё как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "none");
    const { token } = await newFamily();
    expect((await pay(token, { plan: "print-1" })).status).toBe(201);
  });
});

describe("адрес живёт столько, сколько нужен", () => {
  async function paid() {
    const { token } = await newFamily();
    return order((await pay(token, { plan: "print-1", delivery: DELIVERY })).data.orderId);
  }

  it("новая цена — новый заказ: адрес переехал вместе с ним", async () => {
    vi.stubEnv("PAY_DEMO_FLOW", "redirect");
    const { token } = await newFamily();
    const old = await order((await pay(token, { plan: "print-1", delivery: DELIVERY })).data.orderId);
    expect(old.status).not.toBe("paid");
    const now = old.amount_kzt;
    memoryPaymentsStore().orders.find((x) => x.id === old.id)!.amount_kzt = now - 1_000; // заказ создан по прежней цене
    const next = await reissueOrder(serverPayments(), await order(old.id), now);
    expect(next.id).not.toBe(old.id);
    expect(await readDelivery(next)).toEqual(DELIVERY);
    expect(await hasDelivery(old)).toBe(false);
  });

  it("очередь печати: отправленный заказ остаётся, пока адрес не стёрт", async () => {
    const o = await paid();
    const store = memoryPaymentsStore();
    const has = async () => (await printQueueWithDeliveries(store, 500)).orders.some((x) => x.id === o.id);
    expect(await has()).toBe(true);
    await serverPayments().setPrintStage(o.id, "sent_to_print");
    await serverPayments().setPrintStage(o.id, "shipped");
    expect((await printQueueWithDeliveries(store, 500)).withAddress).toContain(o.id);
    expect(await has()).toBe(true);
    expect(await eraseDelivery(o.id)).toBe(true);
    expect(await has()).toBe(false);
  });

  it("сверка стирает: отправлен больше 30 дней назад, закрыт больше суток назад; остальное не трогает", async () => {
    const [live, sentOld, sentNew, refunded, partOld, partNew] = [await paid(), await paid(), await paid(), await paid(), await paid(), await paid()];
    const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
    const row = (id: string) => memoryPaymentsStore().orders.find((x) => x.id === id)!;
    Object.assign(row(sentOld.id), { print_stage: "shipped", print_stage_at: ago(31) });
    Object.assign(row(sentNew.id), { print_stage: "shipped", print_stage_at: ago(29) });
    Object.assign(row(refunded.id), { status: "refunded", updated_at: ago(2) });
    // #2052: вернули часть денег и не отправили — 60 дней без движения
    Object.assign(row(partOld.id), { status: "partially_refunded", refunded_kzt: 1_000, updated_at: ago(61) });
    Object.assign(row(partNew.id), { status: "partially_refunded", refunded_kzt: 1_000, updated_at: ago(59) });
    await reconcilePayments();
    expect(await hasDelivery(live)).toBe(true);
    expect(await hasDelivery(sentNew)).toBe(true);
    expect(await hasDelivery(sentOld)).toBe(false);
    expect(await hasDelivery(refunded)).toBe(false);
    expect(await hasDelivery(partOld)).toBe(false);
    expect(await hasDelivery(partNew)).toBe(true);
    // книгу всё-таки печатают — семья может указать адрес заново
    expect(await deliveryEditable(await order(partOld.id))).toBe(true);
  });
});
