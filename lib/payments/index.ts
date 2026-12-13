// Порт оплаты. В MLP — только демо-адаптер: «оплачено (демо)», денег нет.
// Настоящие Kaspi / Freedom / Telegram Stars — новые адаптеры этого же интерфейса после конкурса.
// Владелец интерфейса — Z6, экраны оплаты и допов — Z4 (I7).
import type { DemoOrder, LangOrder, TaleOrder, Uuid } from "@/lib/types";

export type ProductKind = "digital" | "print";

export interface CheckoutRequest {
  familyId: Uuid;
  product: ProductKind;
  extras: string[];
}

export interface CheckoutResult {
  orderId: Uuid | null;
  status: DemoOrder["status"];
  amountKzt: number;
  /** Для настоящих провайдеров — ссылка на оплату; у демо всегда null */
  redirectUrl: string | null;
}

export interface PaymentPort {
  readonly name: string;
  quote(req: CheckoutRequest): number;
  checkout(req: CheckoutRequest): Promise<CheckoutResult>;
}

/**
 * Цены, ₸, из финансовой модели питча (I7). Один источник для экрана оплаты, демо-заказа и слайдов.
 * Это цены прежнего пути (без флага payments_v2). Каталог и прайс payments_v2 — lib/payments/catalog.ts.
 */
export const PLAN_PRICES_KZT = {
  digital: [6_900, 14_900, 24_900],
  print: [39_900, 59_900],
} as const satisfies Record<ProductKind, readonly number[]>;

// S3a: B2B_KZT_PER_STORY (25 000 ₸ за историю) снят — цена центра только в org_prices (27 900 ₸, печатная «Стандарт»,
// каталог 05.12) и на странице семьи не показывается.

/** Базовая цена продукта = первый уровень. */
export const PRICES_KZT: Record<ProductKind, number> & Record<string, number> = {
  digital: PLAN_PRICES_KZT.digital[0],
  print: PLAN_PRICES_KZT.print[0],
};

/** Ключ допа «уровень N продукта» (N ≥ 2): доплата до цены уровня, интерфейс порта не меняется. */
export function planExtraKey(product: ProductKind, tier: number): string {
  return `plan:${product}-${tier}`;
}

const planUpgrades: Record<string, number> = Object.fromEntries(
  (Object.keys(PLAN_PRICES_KZT) as ProductKind[]).flatMap((p) =>
    PLAN_PRICES_KZT[p].slice(1).map((price, i) => [planExtraKey(p, i + 2), price - PRICES_KZT[p]]),
  ),
);

/** Допы, которые можно оплатить уже сейчас (слайд питча). */
export const EXTRAS_KZT: Record<string, number> = {
  tale: 6_900,
  ...planUpgrades,
};

/**
 * Допы «скоро» со слайда питча: цена видна, оплатить пока нельзя (их нет в EXTRAS_KZT — сервер отклонит).
 * archive — подписка, ₸ в месяц.
 */
export const SOON_EXTRAS_KZT = {
  copy: 17_900,
  video: 14_900,
  tree: 9_900,
  translation: 4_900,
  archive: 1_490,
  legacy: 89_900,
} as const;

export type SoonExtraId = keyof typeof SOON_EXTRAS_KZT;

/**
 * #306 (флаг lang_change): ещё один язык книги сверх базовой пары (после бесплатной главы языки книги не меняются —
 * только докупить). Цена — черновик 4 900 ₸ (docs/HANDOFF.md §5.1, #236; «цену обсудим»).
 */
export const LANG_EXTRA_KZT = 4_900;

/** Ключ допа «язык книги»: lang:kk / lang:ko — в demo_orders.extras заказа product = "lang". */
export function langExtraKey(lang: string): string {
  return `lang:${lang}`;
}

export interface LangCheckoutRequest {
  familyId: Uuid;
  lang: string;
}

/** Сохранение демо-заказа языка (product = "lang"); в проде — insert в demo_orders, в тестах — память. */
export type SaveLangOrder = (row: Omit<LangOrder, "id" | "created_at">) => Promise<Uuid | null>;

/** Демо-оплата языка книги: денег нет, заказ сразу «оплачено (демо)». Настоящий провайдер — новый адаптер. */
export async function checkoutLangDemo(save: SaveLangOrder, req: LangCheckoutRequest): Promise<CheckoutResult> {
  const amountKzt = LANG_EXTRA_KZT;
  const orderId = await save({
    family_id: req.familyId,
    product: "lang",
    amount_kzt: amountKzt,
    extras: [langExtraKey(req.lang)],
    status: "paid_demo",
    provider: "demo",
    paid_at: new Date().toISOString(),
  });
  return { orderId, status: "paid_demo", amountKzt, redirectUrl: null };
}

/**
 * #532 (флаг tales_v2): «Сказка 2.0» — отдельная покупка (демо). Цена — текущая демо-цена сказки (EXTRAS_KZT.tale), одной
 * константой; итоговые цены двух сказок — решение Данила в #503, здесь не меняем.
 */
export const TALE2_EXTRA_KZT = EXTRAS_KZT.tale!;

/** Ключ допа «Сказка 2.0» в demo_orders.extras заказа product = "tale2". */
export const TALE2_EXTRA_KEY = "tale2";

/** Сохранение демо-заказа «Сказки 2.0» (product = "tale2"); в проде — insert в demo_orders, в тестах — память. */
export type SaveTaleOrder = (row: Omit<TaleOrder, "id" | "created_at">) => Promise<Uuid | null>;

/** Демо-оплата «Сказки 2.0»: денег нет, заказ сразу «оплачено (демо)». Генерация — только после неё (lib/tale). */
export async function checkoutTale2Demo(save: SaveTaleOrder, req: { familyId: Uuid }): Promise<CheckoutResult> {
  const amountKzt = TALE2_EXTRA_KZT;
  const orderId = await save({
    family_id: req.familyId,
    product: "tale2",
    amount_kzt: amountKzt,
    extras: [TALE2_EXTRA_KEY],
    status: "paid_demo",
    provider: "demo",
    paid_at: new Date().toISOString(),
  });
  return { orderId, status: "paid_demo", amountKzt, redirectUrl: null };
}

/** Уровень, выбранный на экране оплаты по умолчанию: «Стандарт» цифровой книги. */
export const DEFAULT_PLAN_ID = "digital-2";

export function quoteKzt(req: Pick<CheckoutRequest, "product" | "extras">): number {
  return (PRICES_KZT[req.product] ?? 0) + req.extras.reduce((s, e) => s + (EXTRAS_KZT[e] ?? 0), 0);
}

/** Куда сохранить демо-заказ. В проде — insert в demo_orders (I7), в тестах — память. */
export type SaveDemoOrder = (row: Omit<DemoOrder, "id" | "created_at">) => Promise<Uuid | null>;

export function createDemoPayments(save: SaveDemoOrder): PaymentPort {
  return {
    name: "demo",
    quote: quoteKzt,
    async checkout(req) {
      const amountKzt = quoteKzt(req);
      const orderId = await save({
        family_id: req.familyId,
        product: req.product,
        amount_kzt: amountKzt,
        extras: req.extras,
        status: "paid_demo",
        provider: "demo",
        paid_at: new Date().toISOString(),
      });
      return { orderId, status: "paid_demo", amountKzt, redirectUrl: null };
    },
  };
}
