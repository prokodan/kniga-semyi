// S1а: демо-провайдер — ведёт себя как настоящий эквайер, но денег нет.
//   create   → id платежа «demo_…»; режим redirect — адрес «страницы оплаты» /checkout/<токен>/pay?order=…;
//              режим instant (по умолчанию) — подписанное уведомление «оплачено» сразу (confirmation), сервер проводит его
//              тем же handleWebhook, что и HTTP-вебхук;
//   parseWebhook → проверка HMAC-SHA256 тела секретом (timingSafeEqual), иначе null;
//   status   → у демо нет внешнего состояния, поэтому отвечает по режиму (сверка зависших, задание payments.reconcile):
//              instant — «paid» (провайдер «подтвердил бы» платёж, уведомление потерялось по дороге),
//              redirect — «failed» (человек не дошёл до страницы оплаты за отведённое время; поздняя оплата всё равно пройдёт:
//              failed → paid разрешён);
//   refund   → «возврат проведён» сразу (Т12: любая целая сумма > 0, в том числе частичная; тот же ключ — тот же id возврата).
// Секрет — DEMO_PAY_SECRET (или CRON_SECRET); подпись демо не защищает деньги (их нет), она проверяет, что путь
// «уведомление → статус → права» тот же, что у настоящего провайдера.
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { CreatePaymentInput, CreatePaymentResult, PaymentProvider, ProviderEvent, WebhookInput } from "../port";

export type DemoFlow = "instant" | "redirect";

export interface DemoOptions {
  secret: string;
  flow: DemoFlow;
  /** Страница оплаты демо (режим redirect): returnUrl → адрес «провайдера» */
  payPageUrl?: (i: CreatePaymentInput, providerRef: string) => string;
}

export interface DemoEventBody {
  event_id: string;
  kind: ProviderEvent["kind"];
  provider_ref: string;
  order_id: string | null;
  amount_kzt: number;
  currency: string;
}

export function signDemo(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

/** Подписанное уведомление демо — его «присылает провайдер» (instant, страница оплаты, тесты). */
export function demoEvent(secret: string, body: DemoEventInput): { rawBody: string; signature: string } {
  const full: DemoEventBody = { event_id: body.event_id ?? `demo_evt_${randomUUID()}`, currency: "KZT", ...body };
  const rawBody = JSON.stringify(full);
  return { rawBody, signature: signDemo(secret, rawBody) };
}

function sameSig(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

export type DemoEventInput = Omit<DemoEventBody, "event_id" | "currency"> & { event_id?: string };

export interface DemoProvider extends PaymentProvider {
  /** Подписанное уведомление этого провайдера (страница оплаты демо, тесты) */
  event(b: DemoEventInput): { rawBody: string; signature: string };
}

export function createDemoProvider(o: DemoOptions): DemoProvider {
  return {
    name: "demo",
    mode: "demo",
    supports: { refund: true, recurring: false, fiscal: false },
    async create(i: CreatePaymentInput): Promise<CreatePaymentResult> {
      const providerRef = `demo_${randomUUID()}`;
      if (o.flow === "redirect" && o.payPageUrl) return { providerRef, redirectUrl: o.payPageUrl(i, providerRef), confirmation: null };
      return {
        providerRef,
        redirectUrl: null,
        confirmation: demoEvent(o.secret, { kind: "paid", provider_ref: providerRef, order_id: i.orderId, amount_kzt: i.amountKzt }),
      };
    },
    async parseWebhook(i: WebhookInput): Promise<ProviderEvent | null> {
      if (!i.signature || !sameSig(signDemo(o.secret, i.rawBody), i.signature)) return null;
      let b: Partial<DemoEventBody>;
      try {
        b = JSON.parse(i.rawBody) as Partial<DemoEventBody>;
      } catch {
        return null;
      }
      if (typeof b.event_id !== "string" || typeof b.provider_ref !== "string" || typeof b.amount_kzt !== "number") return null;
      if (b.kind !== "paid" && b.kind !== "failed" && b.kind !== "refunded") return null;
      return {
        eventId: b.event_id,
        kind: b.kind,
        providerRef: b.provider_ref,
        orderId: typeof b.order_id === "string" ? b.order_id : null,
        amountKzt: b.amount_kzt,
        currency: typeof b.currency === "string" ? b.currency : "KZT",
      };
    },
    async status() {
      return o.flow === "instant" ? "paid" : "failed";
    },
    async refund(r: { providerRef: string; amountKzt: number; reason: string; idempotencyKey?: string }) {
      if (!Number.isInteger(r.amountKzt) || r.amountKzt <= 0) throw new Error("demo: сумма возврата — целое число тенге больше нуля");
      const id = r.idempotencyKey ? createHash("sha256").update(`demo:refund:${r.providerRef}:${r.idempotencyKey}`).digest("hex").slice(0, 32) : randomUUID();
      return { providerRefundId: `demo_refund_${id}`, status: "done" };
    },
    event: (b) => demoEvent(o.secret, b),
  };
}
