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
import { printOrders } from "@/lib/db/print/orders";
import type { PrintMove } from "@/lib/print/flow";
import { serverPayments } from "@/lib/payments/server";
import { printAddressAction, printDeliveredAction, printStageAction } from "./print-action";

const DELIVERY = { name: "Тестовый Получатель", phone: "+7 700 000 00 00", address: "Алматы, улица Примерная, 1" };
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

async function paidPrint() {
  const flags = process.env.FLAGS_ON;
  vi.stubEnv("FLAGS_ON", "payments_v2"); // покупка по прежней цене: с print_partners_v1 печать без макета не продаём
  const p = serverPayments();
  const { order } = await p.createOrder({ familyId: crypto.randomUUID(), items: [{ sku: "book.print.standard" }], idempotencyKey: crypto.randomUUID() });
  await saveDelivery(order, DELIVERY);
  const start = await p.createPayment(order, URLS);
  if (start.confirmation) await p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  const paid = (await p.getStatus(order.id))!;
  vi.stubEnv("FLAGS_ON", flags); // как было в самом тесте
  return paid;
}
async function delivered(order: string, confirm = "yes") {
  const fd = new FormData();
  fd.set("confirm", confirm);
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
  vi.stubEnv("FLAGS_ON", "payments_v2"); // прежний путь: печать ещё не в общей очереди (она — в последнем блоке)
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
    expect((await delivered(o.id)).err).toContain("нет прав");
    expect(await hasDelivery(o)).toBe(true);
    expect((await delivered(o.id, "")).err).toContain("ответьте на вопрос"); // 3А: старая вкладка без вопроса
    expect(await hasDelivery(o)).toBe(true);
    expect((await delivered(o.id)).ok).toContain("адрес доставки стёрт");
    expect(await hasDelivery(o)).toBe(false);
  });
});

describe("«Передано в типографию» (3А)", () => {
  const mark = async (order: string, extra: Record<string, string>) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries({ order, stage: "sent_to_print", return: "/admin/centers/print", ...extra })) fd.set(k, v);
    return printStageAction(fd).then(
      () => "",
      (e: Error) => decodeURIComponent(e.message),
    );
  };
  it("без ответа на вопрос — ничего не отмечено; с ответом — отметка и назад в «Печать»", async () => {
    const o = await paidPrint();
    expect(await mark(o.id, {})).toContain("ответьте+на+вопрос");
    expect((await serverPayments().getStatus(o.id))?.print_stage ?? null).toBeNull();
    const to = await mark(o.id, { confirm: "yes" });
    expect(to).toMatch(/^to:\/admin\/centers\/print\?ok=/);
    expect((await serverPayments().getStatus(o.id))?.print_stage).toBe("sent_to_print");
  });
  it("вход кодом на почту работает и без запасного PIN", async () => {
    vi.stubEnv("ADMIN_PIN", "");
    const o = await paidPrint();
    expect(await mark(o.id, { confirm: "yes" })).toContain("?ok=");
  });
});

describe("заказ печати в общей очереди (П6)", () => {
  const led = async () => {
    const o = await paidPrint();
    const { order } = await printOrders()!.create({ source: "family", orderId: o.id, familyId: o.family_id, country: "KZ", kind: "standard", copies: 1 });
    return { o, id: order.id, number: order.number };
  };
  const mark = async (order: string) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries({ order, stage: "sent_to_print", confirm: "yes" })) fd.set(k, v);
    const to = await printStageAction(fd).then(
      () => "",
      (e: Error) => e.message,
    );
    return new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  };
  it("прежняя отметка закрыта и зовёт в заказ; адрес стирают только у доставленного", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2,print_partners_v1");
    const { o, id, number } = await led();
    expect((await mark(o.id)).get("err")).toContain(`№ ${number}`);
    expect((await serverPayments().getStatus(o.id))?.print_stage ?? null).toBeNull();
    const step = async (move: PrintMove) => expect((await printOrders()!.move({ id, move, side: "us", key: move, actor: "a", tracking: "T-1" })).ok, move).toBe(true);
    for (const m of ["take", "file_ok", "start_print", "ready", "send"] as const) await step(m);
    expect((await delivered(o.id)).err).toContain("«Доставлен»");
    expect(await hasDelivery(o)).toBe(true);
    await step("deliver");
    expect((await delivered(o.id)).ok).toContain("адрес доставки стёрт");
    expect(await hasDelivery(o)).toBe(false);
  });
  it("флаг выключен — отметки работают как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const { o } = await led();
    expect((await mark(o.id)).get("ok")).toBeTruthy();
  });
});
