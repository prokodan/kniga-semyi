// Х1 (#1526): возврат аудиокниги — полный до подтверждения «Книги вслух»; после подтверждения — отказ (наша ошибка — промокод
// через поддержку); возврат прошёл — сборка останавливается (порт audiobookRefund).
import { describe, expect, it } from "vitest";
import { defaultPriceBook } from "./catalog";
import { createDemoProvider } from "./providers/demo";
import { createPayments } from "./service";
import { MemoryPaymentsStore } from "./store";

const FAM = "11111111-1111-4111-8111-111111111111";
const URLS = { returnUrl: "/r", failUrl: "/f", resultUrl: "/w" };

function setup(started: boolean) {
  const store = new MemoryPaymentsStore();
  const demo = createDemoProvider({ secret: "s", flow: "instant" });
  const stopped: string[] = [];
  const p = createPayments({
    store,
    providers: { demo },
    defaultProvider: "demo",
    priceBook: async () => defaultPriceBook(),
    audiobookRefund: { blocked: async () => started, stopped: async (o) => void stopped.push(o.id) },
  });
  return { store, p, stopped };
}

async function buy(s: ReturnType<typeof setup>, sku: string, meta?: Record<string, string>) {
  const r = await s.p.createOrder({ familyId: FAM, items: [{ sku, ...(meta ? { meta } : {}) }], idempotencyKey: `k-${sku}-${Math.random()}` });
  const start = await s.p.createPayment(r.order, URLS);
  if (start.confirmation) await s.p.handleWebhook("demo", start.confirmation.rawBody, start.confirmation.signature);
  return (await s.p.getStatus(r.order.id))!;
}

describe("Х1 #1526: возврат аудиокниги", () => {
  it("до подтверждения — полный возврат, сборка остановлена", async () => {
    const s = setup(false);
    const o = await buy(s, "extra.audiobook", { lang: "ru" });
    expect((await s.p.refund(o.id, "family_request")).status).toBe("refunded");
    expect(s.stopped).toEqual([o.id]);
  });

  it("после подтверждения «Книги вслух» — отказ с понятным текстом, денег не трогаем", async () => {
    const s = setup(true);
    const o = await buy(s, "extra.audiobook", { lang: "ru" });
    await expect(s.p.refund(o.id, "family_request")).rejects.toMatchObject({ code: "not_refundable" });
    expect(s.store.refunds).toHaveLength(0);
    expect(s.stopped).toEqual([]);
  });

  it("заказ без аудиокниги — порт не спрашивают", async () => {
    const s = setup(true);
    const o = await buy(s, "extra.tale2");
    expect((await s.p.refund(o.id, "test")).status).toBe("refunded");
    expect(s.stopped).toEqual([]);
  });
});
