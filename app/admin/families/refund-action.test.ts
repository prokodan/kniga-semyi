// П2 (#1055, флаг refund_second_book): оператор видит вычет до возврата — без отметки «Скидку проверил» деньги не двигаются.
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to:${to}`);
  },
  unstable_rethrow: () => undefined,
}));
vi.mock("@/lib/authz/server", async (orig) => ({ ...(await orig<typeof import("@/lib/authz/server")>()), requireActor: async () => ({ kind: "staff" }) }));
const log = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/lib/db/access-log", () => ({ appendAccessLog: log }));
vi.mock("../_lib/privacy", () => ({ adminActorId: async () => "adm", ipHash: () => null }));
import { serverPayments } from "@/lib/payments/server";
import { refundOrderAction } from "./refund-action";

const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

async function buy(familyId: string, payerBooks: number) {
  const p = serverPayments();
  const { order } = await p.createOrder({ familyId, items: [{ sku: "book.digital.standard" }], idempotencyKey: crypto.randomUUID(), payerBooks });
  const start = await p.createPayment(order, URLS);
  if (start.confirmation) await p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await p.getStatus(order.id))!;
}
async function press(order: string, more: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ return: "/admin/families", order, reason: "family_request", ...more })) fd.set(k, v);
  const to = await refundOrderAction(fd).then(
    () => "",
    (e: Error) => e.message,
  );
  const q = new URL(to.replace(/^to:/, ""), "http://x").searchParams;
  return { ok: q.get("ok"), err: q.get("err") };
}

describe("«Вернуть» первую книгу, когда вторая куплена со скидкой", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_PIN", "123456");
    log.mockClear();
  });

  async function two() {
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()];
    await serverPayments().store.linkPayer(b, a);
    return { a: await buy(a, 0), b: await buy(b, 1) };
  }

  it("флаг включён: сначала сумма и номер второго заказа, ничего не возвращено; с отметкой — 11 920 ₸", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2,refund_second_book");
    const { a, b } = await two();
    const first = await press(a.id);
    expect(first.err).toContain("Вернём 11920 ₸, удержим 2980 ₸");
    expect(first.err).toContain(`№ ${b.number}`);
    expect(log).not.toHaveBeenCalled();
    expect((await serverPayments().getStatus(a.id))?.status).toBe("paid");
    expect((await press(a.id, { net: "yes" })).ok).toContain("возвращено 11920 ₸ из 14900 ₸");
    expect(await serverPayments().getStatus(a.id)).toMatchObject({ status: "refunded", refunded_kzt: 11_920 });
    // вторую возвращаем без вопросов: вычитать нечего
    expect((await press(b.id)).ok).toContain("возврат проведён, права сняты");
    expect((await serverPayments().getStatus(a.id))?.refunded_kzt).toBe(14_900);
  });

  it("флаг включён, брак — сразу и полностью; флаг выключен — как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2,refund_second_book");
    const x = await two();
    expect((await press(x.a.id, { reason: "defect" })).ok).toContain("возврат проведён, права сняты");
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const y = await two();
    expect((await press(y.a.id)).ok).toContain("возврат проведён, права сняты");
    expect((await serverPayments().getStatus(y.a.id))?.refunded_kzt).toBe(14_900);
  });

  it("форма показала одну сумму, а часть уже вернули — возврата нет, пока сотрудник не увидит новую", async () => {
    vi.stubEnv("FLAGS_ON", "payments_v2");
    const { a } = await two();
    expect((await press(a.id, { amount: "900", reason: "defect" })).ok).toContain("возвращено 900 ₸");
    expect((await press(a.id, { left: "14900" })).err).toContain("изменился");
    expect((await serverPayments().getStatus(a.id))?.refunded_kzt).toBe(900);
    expect((await press(a.id, { left: "14000" })).ok).toContain("возврат проведён, права сняты");
  });
});
