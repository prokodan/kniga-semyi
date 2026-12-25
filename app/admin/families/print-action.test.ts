// 2А (#1910): адрес доставки в админке — только сотруднику и только после записи в журнал; «Вручена» стирает его.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
}));
const actor = vi.hoisted(() => vi.fn(async (): Promise<unknown> => ({ kind: "staff" })));
vi.mock("@/lib/authz/server", async (orig) => ({ ...(await orig<typeof import("@/lib/authz/server")>()), requireActor: actor }));
const log = vi.hoisted(() => vi.fn(async (..._row: unknown[]): Promise<void> => undefined));
vi.mock("@/lib/db/access-log", () => ({ appendAccessLog: log }));
vi.mock("../_lib/privacy", () => ({ adminActorId: async () => "adm", ipHash: () => null }));
import { hasDelivery, saveDelivery } from "@/lib/payments/delivery-server";
import { serverPayments } from "@/lib/payments/server";
import { printAddressAction, printDeliveredAction } from "./print-action";

const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Алматы, улица Примерная, 1" };
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

async function paidPrint() {
  const p = serverPayments();
  const { order } = await p.createOrder({ familyId: crypto.randomUUID(), items: [{ sku: "book.print.standard" }], idempotencyKey: crypto.randomUUID() });
  await saveDelivery(order, DELIVERY);
  const start = await p.createPayment(order, URLS);
  if (start.confirmation) await p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await p.getStatus(order.id))!;
}
async function delivered(order: string) {
  const fd = new FormData();
  fd.set("order", order);
  const to = await printDeliveredAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}

beforeEach(() => {
  vi.stubEnv("ADMIN_PIN", "123456");
  log.mockReset();
  actor.mockReset().mockResolvedValue({ kind: "staff" });
});

describe("«Показать адрес»", () => {
  it("сначала журнал (без адреса в записи), потом адрес", async () => {
    const o = await paidPrint();
    expect(await printAddressAction(o.id)).toEqual({ delivery: DELIVERY });
    expect(log).toHaveBeenCalledWith(expect.objectContaining({ action: "print_delivery", family_id: o.family_id, resource: `order:${o.number}` }));
    expect(JSON.stringify(log.mock.calls)).not.toContain("Примерная");
  });
  it("не сотрудник или журнал не записался — адреса нет", async () => {
    const o = await paidPrint();
    actor.mockRejectedValueOnce(new Error("no"));
    expect(await printAddressAction(o.id)).toHaveProperty("error");
    expect(log).not.toHaveBeenCalled();
    log.mockRejectedValueOnce(new Error("db"));
    expect(await printAddressAction(o.id)).toHaveProperty("error");
  });
});

describe("«Вручена»", () => {
  it("до отправки — нельзя; после — адрес стёрт", async () => {
    const o = await paidPrint();
    expect((await delivered(o.id)).err).toContain("Сначала отметьте");
    expect(await hasDelivery(o)).toBe(true);
    await serverPayments().setPrintStage(o.id, "sent_to_print");
    await serverPayments().setPrintStage(o.id, "shipped");
    actor.mockRejectedValueOnce(new Error("no"));
    expect((await delivered(o.id)).err).toContain("Сессия истекла");
    expect(await hasDelivery(o)).toBe(true);
    expect((await delivered(o.id)).ok).toContain("адрес доставки стёрт");
    expect(await hasDelivery(o)).toBe(false);
  });
});
