// А5-1 (флаг staff_v1): реестр адаптеров оплаты — что можно выбрать в суперадминке («Провайдеры»). Выбрать можно только
// зарегистрированный адаптер (есть код в lib/payments/providers и строка в serverPayments) с заданными секретами; будущие
// (freedom) видны как «ещё не подключён». Секреты — только в окружении: экран показывает «задано / не задано» по именам
// переменных, без значений. S2c-0: halyk — «подключён (тест)» на тестовом стенде (HALYK_ENV≠prod); в Production тестовый
// стенд не выбирается (оплата без денег открыла бы права). Чистый модуль: без server-only и окружения (env передают снаружи).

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
  {
    id: "halyk",
    title: "Halyk ePay",
    registered: true,
    secrets: { all: ["HALYK_CLIENT_ID", "HALYK_CLIENT_SECRET", "HALYK_TERMINAL"] },
    note: "Страница оплаты банка, postLink с secret_hash + сверка статуса, возврат по API. HALYK_ENV=test (по умолчанию) — тестовый стенд, без денег; prod — после договора (docs/v3/PAYMENTS.md §8а).",
  },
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

export interface AdapterStatus {
  /** Подпись на экране «Провайдеры» */
  label: "подключён" | "подключён (тест)" | "не настроен" | "ещё не подключён" | "тест — не в Production";
  /** Можно выбрать для новых заказов */
  selectable: boolean;
}

/**
 * Состояние адаптера для экрана и для выбора: зарегистрирован ли, заданы ли секреты, тестовый ли стенд.
 * demo — всегда (подпись демо в Production проверяет сервер). halyk на тестовом стенде в Production — не выбирается.
 */
export function adapterStatus(a: PaymentAdapterInfo, env: Partial<Record<string, string | undefined>>, isProduction: boolean): AdapterStatus {
  if (!a.registered) return { label: "ещё не подключён", selectable: false };
  if (a.id === "demo") return { label: "подключён", selectable: true };
  if (!adapterSecretsSet(a, env)) return { label: "не настроен", selectable: false };
  if (a.id === "halyk" && env.HALYK_ENV?.trim() !== "prod") {
    return isProduction ? { label: "тест — не в Production", selectable: false } : { label: "подключён (тест)", selectable: true };
  }
  return { label: "подключён", selectable: true };
}

/**
 * Какой адаптер платит новые заказы: выбор суперадминки → PAY_PROVIDER → demo; применяется только доступный (available:
 * зарегистрирован и настроен — решает сервер). Незарегистрированный, ненастроенный или неизвестный выбор не применяется
 * (заказы не ломаются из-за строки в базе или снятых ключей).
 */
export function effectivePayProvider(
  choice: string | null | undefined,
  envProvider: string | undefined,
  available: (id: string) => boolean = (id) => Boolean(paymentAdapter(id)?.registered),
): string {
  const c = paymentAdapter(choice?.trim());
  if (c?.registered && available(c.id)) return c.id;
  const e = envProvider?.trim();
  if (e && e !== "demo" && !available(e)) return "demo";
  return e || "demo";
}
