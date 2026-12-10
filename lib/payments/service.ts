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
//   Т3: повышение тарифа цифры — доплата разницы, печать после цифры — зачёт (books.ts, pricing.ts), язык книги — заказ
//   extra.lang с правом extra.lang.<код>; reconcile — сверка зависших заказов (задание lib/jobs payments.reconcile).
import { createHash } from "node:crypto";
import { bookRelation, distinctBooks, type OwnedBook } from "./books";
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
      | "already_owned"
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
  /** meta.storyteller — ключ книги (другой рассказчик = новая книга); meta.lang — язык для extra.lang */
  items: { sku: string; meta?: Record<string, string> }[];
  idempotencyKey: string;
  /** Сколько книг у плательщика в ДРУГИХ его семьях (аккаунты, S1в): входит в «вторую книгу». Пока никто не передаёт — 0. */
  payerBooks?: number;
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

export interface ReconcileOptions {
  /** Заказ created / pending дольше стольких минут — спрашиваем провайдера (по умолчанию 15) */
  pendingAfterMin?: number;
  /** created / pending дольше стольких минут и провайдер не подтвердил оплату — expired (по умолчанию 24 ч) */
  expireAfterMin?: number;
  /** Сколько заказов за один заход (по умолчанию 50) */
  limit?: number;
}

/** Итог сверки — только числа. */
export interface ReconcileResult {
  checked: number;
  paid: number;
  failed: number;
  expired: number;
  /** оплаченные заказы, которым дописали права */
  regranted: number;
  /** у провайдера не получилось спросить (ошибка сети / ответа) */
  errors: number;
  /** остались created / pending после сверки */
  stillPending: number;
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

  /**
   * Действующие у семьи книги с суммой, уплаченной за каждую позиция: права на книгу (сумма — из строки заказа, подарок — 0),
   * без них — старый путь demo_orders (сумма старого заказа, не больше текущей цены тарифа: в ней могли быть допы).
   */
  async function ownedBooks(familyId: string, ents: readonly EntitlementRow[], legacy: readonly LegacyOrder[], priceBook: PriceBook): Promise<OwnedBook[]> {
    const at = now();
    const books = ents.filter((e) => isBookSku(e.sku));
    if (books.length > 0) {
      const active = books.filter((e) => isActive(e, at));
      const orders = new Map((await store.ordersOf(familyId)).map((o) => [o.id, o]));
      return active.map((e) => {
        const line = e.order_id ? orders.get(e.order_id)?.items.find((l) => l.sku === e.sku) : undefined;
        return { sku: e.sku, paidKzt: line?.totalKzt ?? 0, book: line?.meta?.storyteller ?? null };
      });
    }
    return legacy
      .filter((o) => o.product === "digital" || o.product === "print")
      .flatMap((o) => legacySkus(o).filter(isBookSku).map((sku) => ({ sku, paidKzt: Math.min(o.amount_kzt, priceBook.amounts[sku] ?? o.amount_kzt), book: null as string | null })));
  }

  async function ownedBooksOf(familyId: string): Promise<OwnedBook[]> {
    const [priceBook, ents, legacy] = await Promise.all([deps.priceBook(now()), store.entitlementsOf(familyId), store.legacyOrders(familyId)]);
    return ownedBooks(familyId, ents, legacy, priceBook);
  }

  /** Расчёт без записи — для экрана (тот же код, что у заказа). */
  async function preview(i: Omit<CartInput, "idempotencyKey">): Promise<Quote> {
    const at = now();
    const [book, ents, legacy] = await Promise.all([deps.priceBook(at), store.entitlementsOf(i.familyId), store.legacyOrders(i.familyId)]);
    const owned = await ownedBooks(i.familyId, ents, legacy, book);
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    return quote({ items: i.items, book, paidBooks: distinctBooks(owned) + (i.payerBooks ?? 0), owned, community: i.community ?? null, org });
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
    const owned = await ownedBooks(i.familyId, ents, legacy, book);
    // Неповторяемое: эта книга у семьи уже есть в том же или более полном виде — возвращаем покупку, второй заказ не создаём.
    // (Повышение тарифа и печать после цифры — не повтор: это доплата и зачёт, они считаются в quote.)
    const rels = i.items.map((it) => (isBookSku(it.sku) ? bookRelation(owned, it.sku, it.meta?.storyteller ?? null) : null));
    const dup = rels.flatMap((r) => (r?.kind === "owned" ? [r.sku] : []));
    if (dup.length > 0) {
      if (dup.length < i.items.length) throw new PaymentError("already_owned", "Эта книга у вас уже есть — уберите её из заказа, пожалуйста");
      const sku = dup[0]!;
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
    // Язык книги: этот язык уже куплен (право extra.lang.<код>) — возвращаем покупку.
    if (i.items.length === 1 && i.items[0]!.sku === "extra.lang") {
      const lang = i.items[0]!.meta?.lang;
      if (!lang || !/^[a-z]{2}$/.test(lang)) throw new PaymentError("not_sellable", "Не указан язык книги");
      const ent = ents.find((e) => e.sku === `extra.lang.${lang}` && isActive(e, at) && e.order_id);
      const order = ent?.order_id ? await store.getOrder(ent.order_id) : null;
      if (order) return { order, created: false };
    }
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    const q = quote({ items: i.items, book, paidBooks: distinctBooks(owned) + (i.payerBooks ?? 0), owned, community: i.community ?? null, org });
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

  /** Права по позициям заказа; язык книги — право на конкретный язык: extra.lang → extra.lang.kk (meta.lang строки). */
  function grantsOf(order: OrderRow, source: EntitlementSource = "order") {
    return order.items.map((l) => ({
      family_id: order.family_id,
      sku: l.sku === "extra.lang" && l.meta?.lang ? `extra.lang.${l.meta.lang}` : l.sku,
      source,
      order_id: order.id,
    }));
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
    // S3a: уплаченное за эту книгу зачтено в более позднем оплаченном заказе (доплата за тариф, печать после цифры) —
    // вернуть сначала его: иначе деньги за цифру вернутся, а зачёт в печати / доплате останется (книга дешевле прайса).
    const blocker = await creditedBy(order);
    if (blocker) {
      throw new PaymentError("not_refundable", `Эта покупка зачтена в заказе № ${blocker.number} — сначала верните его, потом этот`);
    }
    const p = provider(order.provider);
    const r = await p.refund({ providerRef: order.provider_ref ?? order.id, amountKzt: order.amount_kzt, reason });
    await store.recordEvent({ provider: p.name, event_id: r.providerRefundId, order_id: order.id, kind: "refunded", amount_kzt: order.amount_kzt, body_hash: sha256(r.providerRefundId) });
    if (r.status === "requested") return order; // настоящий провайдер пришлёт уведомление «refunded» — его проведёт handleWebhook
    await store.markRefunded(order.id, ["paid"], { status: "refunded", refunded_at: now().toISOString() }, reason);
    return (await store.getOrder(order.id)) ?? order;
  }

  /**
   * Оплаченный заказ той же семьи, в котором зачтена книга из `order` (строка с creditKzt — upgrade / print_credit — по той
   * же книге: ключ meta.storyteller, пусто — основная), созданный позже. null — такого нет, заказ можно вернуть.
   */
  async function creditedBy(order: OrderRow): Promise<OrderRow | null> {
    const books = new Set(order.items.filter((l) => isBookSku(l.sku)).map((l) => l.meta?.storyteller ?? ""));
    if (books.size === 0) return null;
    const later = (await store.ordersOf(order.family_id)).filter(
      (o) => o.id !== order.id && o.status === "paid" && o.created_at >= order.created_at,
    );
    return (
      later.find((o) => o.items.some((l) => isBookSku(l.sku) && (l.creditKzt ?? 0) > 0 && books.has(l.meta?.storyteller ?? ""))) ?? null
    );
  }

  async function rightState(familyId: string, right: Right): Promise<RightState> {
    return stateOf(await store.entitlementsOf(familyId), right, now());
  }

  /** Последний оплаченный заказ книги семьи (без возвращённых). */
  async function paidBookOrder(familyId: string): Promise<OrderRow | null> {
    return (await store.ordersOf(familyId)).find((o) => o.status === "paid" && o.items.some((l) => isBookSku(l.sku))) ?? null;
  }

  /**
   * Сверка зависших заказов (docs/v3/PAYMENTS.md §3.2 п. 6; задание payments.reconcile):
   *   • created / pending дольше pendingAfterMin → provider.status: paid → оплачен + права, failed → failed;
   *     провайдер не знает или «ещё pending» — ждём;
   *   • всё ещё created / pending дольше expireAfterMin → expired (оплата позже всё равно проведётся: expired → paid);
   *   • paid без единой строки права → права дописываются (идемпотентно).
   * Сумма «оплачено» у провайдера по status() не приходит — сверка по сумме идёт только по уведомлению (handleWebhook).
   */
  async function reconcile(o: ReconcileOptions = {}): Promise<ReconcileResult> {
    const t = now();
    const ago = (min: number) => new Date(t.getTime() - min * 60_000).toISOString();
    const limit = o.limit ?? 50;
    const expireAfter = o.expireAfterMin ?? 24 * 60;
    const r: ReconcileResult = { checked: 0, paid: 0, failed: 0, expired: 0, regranted: 0, errors: 0, stillPending: 0 };

    for (const order of await store.staleOrders(["created", "pending"], ago(o.pendingAfterMin ?? 15), limit)) {
      r.checked++;
      let settled = false;
      if (order.provider_ref) {
        try {
          const st = await provider(order.provider).status(order.provider_ref);
          if (st === "paid") {
            await store.markPaid(order.id, ["created", "pending"], { status: "paid", paid_at: t.toISOString() }, grantsOf(order));
            r.paid++;
            settled = true;
          } else if (st === "failed") {
            await store.setStatus(order.id, ["created", "pending"], { status: "failed" });
            r.failed++;
            settled = true;
          }
        } catch (e) {
          r.errors++;
          console.warn(`[payments] сверка заказа № ${order.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка провайдера"}`);
        }
      }
      if (settled) continue;
      if (order.created_at < ago(expireAfter) && (await store.setStatus(order.id, ["created", "pending"], { status: "expired" }))) r.expired++;
      else r.stillPending++;
    }

    // Оборванный шаг «оплачено → права»: смотрим двое суток назад — дальше это уже не оборванный шаг, а решение оператора.
    for (const order of await store.paidWithoutRights(ago(48 * 60), limit)) {
      await store.grant(grantsOf(order));
      r.regranted++;
    }
    return r;
  }

  return { preview, reconcile, createOrder, createPayment, handleWebhook, getStatus, refund, rightState, paidBookOrder, grantsOf, ownedBooksOf };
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
