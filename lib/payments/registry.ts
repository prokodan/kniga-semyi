// А5-1 (флаг staff_v1): реестр адаптеров оплаты — что можно выбрать в суперадминке («Провайдеры»). Выбрать можно только
// зарегистрированный адаптер (есть код в lib/payments/providers и строка в serverPayments); будущие (halyk, freedom) видны как
// «ещё не подключён». Секреты — только в окружении: экран показывает «задано / не задано» по именам переменных, без значений.
// Чистый модуль: без server-only и окружения (env передают снаружи).

export interface PaymentAdapterInfo {
  id: string;
  title: string;
  /** Есть код адаптера — можно выбрать. */
  registered: boolean;
  /** Переменные окружения адаптера (имена, без значений). Хотя бы одна из группы any — достаточно. */
  secrets: { all?: readonly string[]; any?: readonly string[] };
  note: string;
}

export const PAYMENT_ADAPTERS: readonly PaymentAdapterInfo[] = [
  {
    id: "demo",
    title: "Демо (денег нет)",
    registered: true,
    secrets: { any: ["DEMO_PAY_SECRET", "CRON_SECRET"] },
    note: "«Оплачено» тем же путём подписанного уведомления, что у настоящего эквайера; PAY_DEMO_FLOW=redirect — страница оплаты.",
  },
  { id: "halyk", title: "Halyk ePay", registered: false, secrets: { all: ["HALYK_CLIENT_ID", "HALYK_CLIENT_SECRET", "HALYK_TERMINAL"] }, note: "Адаптер ещё не написан." },
  { id: "freedom", title: "Freedom Pay", registered: false, secrets: { all: ["FREEDOM_MERCHANT_ID", "FREEDOM_SECRET_KEY"] }, note: "Адаптер ещё не написан." },
];

export const PAY_PROVIDER_SETTING = "platform.pay_provider";

export function paymentAdapter(id: string | null | undefined): PaymentAdapterInfo | null {
  return PAYMENT_ADAPTERS.find((a) => a.id === id) ?? null;
}

/** Секреты адаптера заданы? Только наличие, без значений. */
export function adapterSecretsSet(a: PaymentAdapterInfo, env: Partial<Record<string, string | undefined>>): boolean {
  const has = (k: string) => Boolean(env[k]?.trim());
  const all = a.secrets.all ?? [];
  const any = a.secrets.any ?? [];
  return all.every(has) && (any.length === 0 || any.some(has));
}

/**
 * Какой адаптер платит новые заказы: выбор суперадминки (только зарегистрированный) → PAY_PROVIDER → demo.
 * Незарегистрированный или неизвестный выбор не применяется (заказы не ломаются из-за строки в базе).
 */
export function effectivePayProvider(choice: string | null | undefined, envProvider: string | undefined): string {
  const c = paymentAdapter(choice?.trim());
  if (c?.registered) return c.id;
  return envProvider?.trim() || "demo";
}
