// S1а (флаг payments_v2): порт провайдера оплаты — «создать платёж → уведомление (вебхук) → статус → возврат».
// Адаптер demo (lib/payments/providers/demo.ts) — полностью рабочий: имитирует редирект на страницу оплаты, подписанное
// уведомление и возврат. Halyk ePay (providers/halyk.ts, S2c-0) — на тестовом стенде банка, боевые ключи — после договора
// (docs/v3/PAYMENTS.md §8а). Freedom Pay — запасной, не написан. Контракт порта для всех адаптеров — providers/contract.test.ts.
// Расчёт цены — не дело провайдера (lib/payments/pricing.ts). Данные карты к нам не попадают: оплата на стороне провайдера.

export interface CreatePaymentInput {
  orderId: string;
  /** № заказа для чека и поддержки */
  number: number;
  amountKzt: number;
  /** Без имён: «Книга семьи, заказ № 1042» */
  description: string;
  /** Позиции для фискального чека — названия из каталога */
  items: { title: string; qty: number; amountKzt: number }[];
  /** Куда провайдер вернёт человека после оплаты и после отказа */
  returnUrl: string;
  failUrl: string;
  /** Адрес уведомлений (вебхук) — /api/payments/webhook/<провайдер> */
  resultUrl: string;
}

export interface CreatePaymentResult {
  /** id платежа у провайдера → orders.provider_ref */
  providerRef: string;
  /** Страница оплаты провайдера (редирект браузера). null — подтверждение без редиректа (confirmationToken). */
  redirectUrl: string | null;
  /** Подтверждение без редиректа: демо «оплатить сразу» — сервер сам проводит уведомление через handleWebhook. */
  confirmation: { rawBody: string; signature: string } | null;
}

export interface ProviderEvent {
  /** id уведомления у провайдера — ключ идемпотентности (payment_events) */
  eventId: string;
  kind: "paid" | "failed" | "refunded";
  providerRef: string;
  orderId: string | null;
  amountKzt: number;
  currency: string;
}

export interface WebhookInput {
  rawBody: string;
  /** Подпись из заголовка (у каждого провайдера свой заголовок — читает ручка вебхука) */
  signature: string | null;
}

export interface PaymentProvider {
  readonly name: string;
  readonly mode: "demo" | "live";
  readonly supports: {
    refund: boolean;
    recurring: boolean;
    fiscal: boolean;
    /** Т12 (#1126): наименьшая сумма ЧАСТИЧНОГО возврата, ₸ (у банка — 10); нет — любая целая сумма ≥ 1 */
    minPartialRefundKzt?: number;
  };
  create(i: CreatePaymentInput): Promise<CreatePaymentResult>;
  /** Проверяет подпись. null — не наше или подпись неверна (ручка отвечает 400). */
  parseWebhook(i: WebhookInput): Promise<ProviderEvent | null>;
  /** Статус платежа у провайдера (сверка зависших pending, задание payments.reconcile). null — провайдер не знает: ждём. */
  status(providerRef: string): Promise<"pending" | "paid" | "failed" | "refunded" | null>;
  /**
   * Возврат суммы amountKzt (≤ остатка; меньше суммы платежа — частичный). Т12 (#1126): idempotencyKey — id строки refunds:
   * тот же ключ → тот же возврат у провайдера (банк не проведёт его дважды при повторе вызова); два частичных возврата на одну
   * и ту же сумму получают разные ключи.
   */
  refund(i: { providerRef: string; amountKzt: number; reason: string; idempotencyKey?: string }): Promise<{ providerRefundId: string; status: "done" | "requested" }>;
}

/**
 * Разрешённые переходы статуса заказа (docs/v3/PAYMENTS.md §3.3). Из failed / cancelled / expired — только в paid:
 * провайдер прислал «оплачено» позже (деньги списаны) — права открываем, а не теряем платёж.
 */
export const TRANSITIONS: Readonly<Record<string, readonly string[]>> = {
  created: ["pending", "paid", "failed", "cancelled", "expired"],
  pending: ["paid", "failed", "cancelled", "expired"],
  paid: ["partially_refunded", "refunded"],
  // Т12 (#1126): частичный возврат — права остаются; ещё один частичный не меняет статус (store.settleRefund), остаток до нуля — refunded
  partially_refunded: ["partially_refunded", "refunded"],
  failed: ["paid"],
  cancelled: ["paid"],
  expired: ["paid"],
  refunded: [],
};

export function canTransition(from: string, to: string): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}
