// S1а (флаг payments_v2): сервис оплаты — заказ, платёж, уведомление, статус, возврат, права. Без окружения и next/*:
// хранилище, провайдеры и прайс приходят параметрами (сборка для сервера — lib/payments/server.ts, в тестах — память).
//
//   createOrder   — корзина → расчёт цены (pricing.ts) → orders (created); тот же ключ идемпотентности — тот же заказ;
//                   книга, которая у семьи уже есть, второй раз не продаётся — возвращается существующая покупка.
//   createPayment — provider.create → pending + provider_ref → { redirectUrl | confirmation }.
//   handleWebhook — подпись → payment_events (повтор — «принято» без новых действий) → сверка суммы → paid + entitlements
//                   (или failed / refunded + снять права). Каждый шаг идемпотентен: повтор уведомления, двойной клик,
//                   оборванный посередине вызов доводятся следующим вызовом.
//   getStatus     — заказ из базы (правда о правах — только уведомление или сверка, не страница возврата).
//   refund        — provider.refund → refunded + снять entitlements заказа.
//   rightState    — что куплено: «active» | «revoked» | «none» (none — у семьи нет строк этого права: вызывающий может
//                   прочитать старый путь demo_orders для совместимости).
import { createHash } from "node:crypto";
import { findSku, isBookSku, planOfSku, rightsOf, sellable, skuTitle, type PriceBook, type Right } from "./catalog";
import type { PaymentProvider } from "./port";
import { quote, type Quote } from "./pricing";
import type { EntitlementRow, EntitlementSource, LegacyOrder, OrderRow, OrderStatus, PaymentsStore } from "./store";

export type RightState = "active" | "revoked" | "none";

export class PaymentError extends Error {
  constructor(
    readonly code:
      | "unknown_sku"
      | "not_sellable"
      | "empty"
      | "bad_code"
      | "unknown_provider"
      | "bad_signature"
      | "unknown_order"
      | "amount_mismatch"
      | "not_paid"
      | "not_refundable"
      | "provider_disabled",
    message: string,
  ) {
    super(message);
  }
}

export interface PaymentsDeps {
  store: PaymentsStore;
  /** Провайдеры по имени; default — кем платить новые заказы */
  providers: Readonly<Record<string, PaymentProvider>>;
  defaultProvider: string;
  /** Прайс на момент (база или зеркало миграции) */
  priceBook(at: Date): Promise<PriceBook>;
  now?: () => Date;
}

export interface CartInput {
  familyId: string;
  items: { sku: string; meta?: Record<string, string> }[];
  idempotencyKey: string;
  community?: { ref: string; pct: number } | null;
  orgRef?: string | null;
}

export interface CreateOrderResult {
  order: OrderRow;
  /** false — повтор: тот же ключ или книга уже куплена (вернули существующий заказ) */
  created: boolean;
  /** Книга уже есть у семьи по старому пути (demo_orders) — нового заказа нет */
  legacy?: LegacyOrder;
}

export interface PaymentStart {
  order: OrderRow;
  redirectUrl: string | null;
}

export interface WebhookResult {
  ok: boolean;
  duplicate?: boolean;
  status?: OrderStatus;
  code?: PaymentError["code"];
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Тариф старого заказа (product + plan:*) → SKU нового каталога; язык, сказки — свои SKU. */
export function legacySkus(o: Pick<LegacyOrder, "product" | "extras">): string[] {
  const extras = Array.isArray(o.extras) ? o.extras : [];
  if (o.product === "tale2") return ["extra.tale2"];
  if (o.product === "lang") return extras.filter((e) => e.startsWith("lang:")).map((e) => `extra.lang.${e.slice(5)}`);
  if (o.product !== "digital" && o.product !== "print") return [];
  const tier = extras.map((e) => /^plan:(digital|print)-(\d)$/.exec(e)).find((m) => m && m[1] === o.product)?.[2] ?? "1";
  const plan = `${o.product}-${tier}`;
  const book = ({ "digital-1": "book.digital.short", "digital-2": "book.digital.standard", "digital-3": "book.digital.full", "print-1": "book.print.standard", "print-2": "book.print.gift" } as Record<string, string>)[plan];
  return [...(book ? [book] : []), ...(extras.includes("tale") ? ["extra.tale"] : [])];
}

function isActive(e: EntitlementRow, at: Date): boolean {
  return !e.revoked_at && (!e.ends_at || new Date(e.ends_at) > at);
}

export function stateOf(rows: readonly EntitlementRow[], right: Right, at: Date): RightState {
  const mine = rows.filter((e) => rightsOf(e.sku).includes(right));
  if (mine.length === 0) return "none";
  return mine.some((e) => isActive(e, at)) ? "active" : "revoked";
}

export function createPayments(deps: PaymentsDeps) {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());

  function provider(name: string): PaymentProvider {
    const p = deps.providers[name];
    if (!p) throw new PaymentError("unknown_provider", "Такого способа оплаты нет");
    return p;
  }

  /** Сколько книг семья уже оплатила: активные права на книгу по заказам; без строк — старый путь demo_orders. */
  async function paidBooks(ents: readonly EntitlementRow[], legacy: readonly LegacyOrder[]): Promise<{ count: number; skus: Set<string> }> {
    const at = now();
    const books = ents.filter((e) => isBookSku(e.sku));
    if (books.length > 0) {
      const active = books.filter((e) => isActive(e, at));
      return { count: new Set(active.map((e) => e.order_id ?? e.id)).size, skus: new Set(active.map((e) => e.sku)) };
    }
    const legacyBooks = legacy.filter((o) => o.product === "digital" || o.product === "print");
    return { count: legacyBooks.length, skus: new Set(legacyBooks.flatMap((o) => legacySkus(o).filter(isBookSku))) };
  }

  /** Расчёт без записи — для экрана (тот же код, что у заказа). */
  async function preview(i: Omit<CartInput, "idempotencyKey">): Promise<Quote> {
    const at = now();
    const [book, ents, legacy] = await Promise.all([deps.priceBook(at), store.entitlementsOf(i.familyId), store.legacyOrders(i.familyId)]);
    const pb = await paidBooks(ents, legacy);
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    return quote({ items: i.items, book, paidBooks: pb.count, community: i.community ?? null, org });
  }

  async function createOrder(i: CartInput): Promise<CreateOrderResult> {
    if (i.items.length === 0) throw new PaymentError("empty", "Корзина пуста");
    const at = now();
    const book = await deps.priceBook(at);
    for (const it of i.items) {
      if (!findSku(it.sku)) throw new PaymentError("unknown_sku", "Такого варианта нет — выберите, пожалуйста, ещё раз");
      if (!sellable(book, it.sku, at)) throw new PaymentError("not_sellable", "Это пока нельзя оплатить");
    }
    // Тот же ключ — тот же заказ (двойной тап, повтор запроса), без пересчёта.
    const [ents, legacy] = await Promise.all([store.entitlementsOf(i.familyId), store.legacyOrders(i.familyId)]);
    // Неповторяемое: книга того же тарифа уже куплена — возвращаем покупку, второй заказ не создаём.
    const books = i.items.filter((it) => isBookSku(it.sku));
    const pb = await paidBooks(ents, legacy);
    if (books.length > 0 && i.items.length === books.length && books.every((b) => pb.skus.has(b.sku))) {
      const sku = books[0]!.sku;
      const ent = ents.find((e) => e.sku === sku && isActive(e, at) && e.order_id);
      const order = ent?.order_id ? await store.getOrder(ent.order_id) : null;
      if (order) return { order, created: false };
      const old = legacy.find((o) => legacySkus(o).includes(sku));
      if (old) return { order: legacyAsOrder(old), created: false, legacy: old };
    }
    // Сказка: уже есть действующее право — второй раз не продаём.
    if (i.items.every((it) => it.sku === "extra.tale2") && stateOf(ents, "tale2", at) === "active") {
      const ent = ents.find((e) => e.sku === "extra.tale2" && isActive(e, at) && e.order_id);
      const order = ent?.order_id ? await store.getOrder(ent.order_id) : null;
      if (order) return { order, created: false };
    }
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    const q = quote({ items: i.items, book, paidBooks: pb.count, community: i.community ?? null, org });
    const p = provider(deps.defaultProvider);
    return store.insertOrder({
      family_id: i.familyId,
      mode: p.mode,
      items: q.lines,
      amount_kzt: q.amountKzt,
      discount_kzt: q.discountKzt,
      price_version: q.version,
      discount_rule: q.rule,
      provider: p.name,
      idempotency_key: i.idempotencyKey,
      ...(i.orgRef ? { org_ref: i.orgRef } : {}),
    });
  }

  function grantsOf(order: OrderRow, source: EntitlementSource = "order") {
    return order.items.map((l) => ({ family_id: order.family_id, sku: l.sku, source, order_id: order.id }));
  }

  /** Платёж по заказу: created → pending. Бесплатный заказ (0 ₸ — подарок, 100 % скидка) оплачен сразу. */
  async function createPayment(order: OrderRow, urls: { returnUrl: string; failUrl: string; resultUrl: string }): Promise<PaymentStart & { confirmation: { rawBody: string; signature: string } | null }> {
    if (order.status === "paid") return { order, redirectUrl: null, confirmation: null };
    if (order.status !== "created" && order.status !== "pending") throw new PaymentError("not_paid", "Этот заказ уже закрыт — оформите, пожалуйста, заново");
    if (order.amount_kzt === 0) {
      const paid = await store.markPaid(order.id, ["created", "pending"], { status: "paid", paid_at: now().toISOString() }, grantsOf(order));
      return { order: paid ?? (await store.getOrder(order.id)) ?? order, redirectUrl: null, confirmation: null };
    }
    const p = provider(order.provider);
    const res = await p.create({
      orderId: order.id,
      number: order.number,
      amountKzt: order.amount_kzt,
      description: `Книга семьи, заказ № ${order.number}`,
      items: order.items.map((l) => ({ title: l.title, qty: 1, amountKzt: l.totalKzt })),
      ...urls,
    });
    const pending =
      (await store.setStatus(order.id, ["created"], { status: "pending", provider_ref: res.providerRef })) ?? (await store.getOrder(order.id)) ?? order;
    return { order: pending, redirectUrl: res.redirectUrl, confirmation: res.confirmation };
  }

  async function handleWebhook(providerName: string, rawBody: string, signature: string | null): Promise<WebhookResult> {
    const p = deps.providers[providerName];
    if (!p) return { ok: false, code: "unknown_provider" };
    const ev = await p.parseWebhook({ rawBody, signature });
    if (!ev) return { ok: false, code: "bad_signature" };
    const order = (ev.orderId ? await store.getOrder(ev.orderId) : null) ?? (await store.orderByProviderRef(p.name, ev.providerRef));
    if (!order || order.provider !== p.name) return { ok: false, code: "unknown_order" };
    const fresh = await store.recordEvent({ provider: p.name, event_id: ev.eventId, order_id: order.id, kind: ev.kind, amount_kzt: ev.amountKzt, body_hash: sha256(rawBody) });
    const t = now().toISOString();
    // Повтор уведомления не делает ничего нового, но доводит оборванный шаг (права после «paid» дописываются идемпотентно).
    if (ev.kind === "paid") {
      if (ev.amountKzt !== order.amount_kzt || ev.currency !== order.currency) return { ok: false, code: "amount_mismatch", status: order.status };
      if (order.status === "refunded") return { ok: true, duplicate: !fresh, status: order.status };
      await store.markPaid(order.id, ["created", "pending", "failed", "expired", "cancelled"], { status: "paid", paid_at: t, provider_ref: ev.providerRef }, grantsOf(order));
    } else if (ev.kind === "failed") {
      await store.setStatus(order.id, ["created", "pending"], { status: "failed" });
    } else {
      await store.markRefunded(order.id, ["paid"], { status: "refunded", refunded_at: t }, "refund");
    }
    const cur = await store.getOrder(order.id);
    return { ok: true, duplicate: !fresh, status: cur?.status ?? order.status };
  }

  async function getStatus(orderId: string): Promise<OrderRow | null> {
    return store.getOrder(orderId);
  }

  async function refund(orderId: string, reason: string): Promise<OrderRow> {
    const order = await store.getOrder(orderId);
    if (!order) throw new PaymentError("unknown_order", "Заказ не найден");
    if (order.status === "refunded") return order;
    if (order.status !== "paid") throw new PaymentError("not_refundable", "Вернуть можно только оплаченный заказ");
    const p = provider(order.provider);
    const r = await p.refund({ providerRef: order.provider_ref ?? order.id, amountKzt: order.amount_kzt, reason });
    await store.recordEvent({ provider: p.name, event_id: r.providerRefundId, order_id: order.id, kind: "refunded", amount_kzt: order.amount_kzt, body_hash: sha256(r.providerRefundId) });
    if (r.status === "requested") return order; // настоящий провайдер пришлёт уведомление «refunded» — его проведёт handleWebhook
    await store.markRefunded(order.id, ["paid"], { status: "refunded", refunded_at: now().toISOString() }, reason);
    return (await store.getOrder(order.id)) ?? order;
  }

  async function rightState(familyId: string, right: Right): Promise<RightState> {
    return stateOf(await store.entitlementsOf(familyId), right, now());
  }

  /** Последний оплаченный заказ книги семьи (без возвращённых). */
  async function paidBookOrder(familyId: string): Promise<OrderRow | null> {
    return (await store.ordersOf(familyId)).find((o) => o.status === "paid" && o.items.some((l) => isBookSku(l.sku))) ?? null;
  }

  return { preview, createOrder, createPayment, handleWebhook, getStatus, refund, rightState, paidBookOrder, grantsOf };
}

export type Payments = ReturnType<typeof createPayments>;

/** Старый демо-заказ в форме заказа — для экрана «Оплачено» и ответа «уже куплено». */
export function legacyAsOrder(o: LegacyOrder): OrderRow {
  const skus = legacySkus(o);
  return {
    id: o.id,
    number: 0,
    family_id: o.family_id,
    account_id: null,
    org_ref: null,
    mode: "demo",
    status: "paid",
    items: skus.map((sku, i) => ({ sku, title: skuTitle(sku), unitKzt: i === 0 ? o.amount_kzt : 0, discountKzt: 0, totalKzt: i === 0 ? o.amount_kzt : 0, rule: null })),
    amount_kzt: o.amount_kzt,
    discount_kzt: 0,
    currency: "KZT",
    price_version: "legacy",
    discount_rule: null,
    provider: "demo",
    provider_ref: null,
    idempotency_key: `legacy:${o.id}`,
    created_at: o.created_at,
    updated_at: o.created_at,
    paid_at: o.paid_at,
    refunded_at: null,
  };
}

/** Тариф заказа книги для экрана: «digital-2». */
export function planOfOrderRow(o: Pick<OrderRow, "items">): string | undefined {
  const book = o.items.find((l) => isBookSku(l.sku));
  return book ? planOfSku(book.sku) : undefined;
}
