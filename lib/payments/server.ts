import "server-only";
// S1а (флаг payments_v2): сборка сервиса оплаты для сервера — хранилище (lib/db/payments), провайдер из окружения,
// прайс из таблицы prices (нет таблицы или строк — зеркало миграции), коды общины, совместимость со старым путём.
//
// Окружение:
//   PAY_PROVIDER      — кем платить новые заказы; сейчас только demo (по умолчанию). Настоящий эквайер — новый адаптер.
//   PAY_DEMO_FLOW     — instant (по умолчанию: «оплачено» сразу, тем же путём уведомления) | redirect (страница оплаты демо).
//   DEMO_PAY_SECRET   — подпись уведомлений демо (по умолчанию CRON_SECRET; локально — постоянная строка).
//   COMMUNITY_CODES   — коды общины «akcc:КОД[,akcc:КОД2]» (−15 %). Не задан: вне Production — «akcc:АКНЦ», в Production — кодов нет.
import { paymentsStore } from "@/lib/db/payments";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { defaultPriceBook, findSku, PLAN_SKU, PRICE_VERSION, sellable, SKUS, type PlanId, type PriceBook, type Right } from "./catalog";
import { PRODUCT_TITLES, type Plan, type SoonExtra } from "./plans";
import { matchCommunityCode, parseCommunityCodes } from "./pricing";
import { createDemoProvider, type DemoProvider } from "./providers/demo";
import { createPayments, legacyAsOrder, legacySkus, planOfOrderRow, type Payments, type RightState } from "./service";
import type { OrderRow, PaymentsStore } from "./store";

/** Новый путь оплаты и новые цены (флаг payments_v2; решается окружением). */
export function paymentsV2(): boolean {
  return flag("payments_v2");
}

const isProd = () => env.vercelEnv() === "production";

function demoSecret(): string {
  return process.env.DEMO_PAY_SECRET?.trim() || process.env.CRON_SECRET?.trim() || "kniga-demo-pay-local";
}

/** Прайс на момент: строки prices (последняя по SKU) поверх зеркала миграции; сбой базы — зеркало и предупреждение. */
export async function loadPriceBook(store: PaymentsStore, at: Date = new Date()): Promise<PriceBook> {
  const base = defaultPriceBook();
  try {
    const rows = await store.prices(at.toISOString());
    if (rows.length === 0) return base;
    const amounts: Record<string, number> = { ...base.amounts };
    const active: Record<string, boolean> = { ...base.active };
    let version = rows[0]!.version;
    for (const r of rows) {
      amounts[r.sku] = r.amount_kzt;
      active[r.sku] = r.active;
      if (r.version > version) version = r.version;
    }
    return { version, amounts, active };
  } catch (e) {
    console.warn("[payments] прайс из базы недоступен, беру зеркало миграции:", e instanceof Error ? e.message : e);
    return base;
  }
}

export interface ServerPaymentsOptions {
  /** Страница оплаты демо для заказа (режим redirect): /checkout/<токен>/pay?order=<id> */
  payPage?: (orderId: string) => string;
}

export function demoProvider(o: ServerPaymentsOptions = {}): DemoProvider {
  const flow = process.env.PAY_DEMO_FLOW?.trim() === "redirect" && o.payPage ? "redirect" : "instant";
  return createDemoProvider({ secret: demoSecret(), flow, ...(o.payPage ? { payPageUrl: (i) => o.payPage!(i.orderId) } : {}) });
}

export function serverPayments(o: ServerPaymentsOptions = {}): Payments & { store: PaymentsStore; demo: DemoProvider } {
  const store = paymentsStore();
  const demo = demoProvider(o);
  const name = process.env.PAY_PROVIDER?.trim() || "demo";
  const svc = createPayments({ store, providers: { demo }, defaultProvider: name, priceBook: (at) => loadPriceBook(store, at) });
  return { ...svc, store, demo };
}

/** Код общины → скидка; null — пусто или не подошёл. */
export function communityDiscount(code: string | null | undefined): { ref: string; pct: number } | null {
  const raw = process.env.COMMUNITY_CODES ?? (isProd() ? "" : "akcc:АКНЦ");
  return matchCommunityCode(parseCommunityCodes(raw), code);
}

/**
 * Состояние права семьи по entitlements. Сбой базы (до migrate таблицы нет) — «none»: вызывающий читает старый путь.
 */
export async function rightState(familyId: string, right: Right): Promise<RightState> {
  try {
    return await serverPayments().rightState(familyId, right);
  } catch (e) {
    console.warn(`[payments] права (${right}):`, e instanceof Error ? e.message : e);
    return "none";
  }
}

/**
 * Куплено ли право (флаг payments_v2): действующая строка entitlements → да; строки есть, но сняты (возврат) → нет;
 * строк этого права у семьи нет → старый путь (legacy: demo_orders / tale_access) — совместимость до переноса Р12.
 */
export async function hasRight(familyId: string, right: Right, legacy: () => Promise<boolean>): Promise<boolean> {
  const st = await rightState(familyId, right);
  if (st === "active") return true;
  if (st === "revoked") return false;
  return legacy();
}

/** Оплаченная книга для экрана «Оплачено»: новый заказ или (совместимость) старый demo_orders. */
export interface PaidBookView {
  planId: string | undefined;
  title: string;
  amountKzt: number;
  orderId: string;
  number: number | null;
}

export async function paidBookView(familyId: string): Promise<PaidBookView | null> {
  try {
    const p = serverPayments();
    const ents = await p.store.entitlementsOf(familyId);
    let order: OrderRow | null = await p.paidBookOrder(familyId);
    if (!order && !ents.some((e) => e.sku.startsWith("book."))) {
      const legacy = (await p.store.legacyOrders(familyId)).filter((o) => o.product === "digital" || o.product === "print").at(-1);
      order = legacy ? legacyAsOrder(legacy) : null;
    }
    if (!order) return null;
    const book = order.items.find((l) => l.sku.startsWith("book."));
    return { planId: planOfOrderRow(order), title: book?.title ?? "Книга", amountKzt: order.amount_kzt, orderId: order.id, number: order.number || null };
  } catch (e) {
    console.warn("[payments] оплаченная книга:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Тарифы экрана оплаты по прайсу (id прежние: digital-1 … print-2), только то, что продаётся. */
export function plansFrom(book: PriceBook, at: Date = new Date()): Plan[] {
  return (Object.keys(PLAN_SKU) as PlanId[]).flatMap((id): Plan[] => {
    const sku = PLAN_SKU[id];
    const s = findSku(sku);
    if (!s || !sellable(book, sku, at)) return [];
    const product = s.kind === "print" ? "print" : "digital";
    return [
      {
        id,
        product,
        tier: Number(id.split("-")[1]),
        title: s.title,
        fullTitle: `${PRODUCT_TITLES[product].short} · ${s.title}`,
        titleKo: s.titleKo,
        note: s.note,
        priceKzt: book.amounts[sku]!,
      },
    ];
  });
}

/** «Скоро» по каталогу: видно цену, оплатить нельзя. «Семья+» — годовая цена, помесячная — в подписи. */
export function soonFrom(book: PriceBook, has: { tree?: boolean; kk?: boolean } = {}): SoonExtra[] {
  const month = book.amounts["sub.family_plus.month"];
  return SKUS.filter((s) => s.status === "soon" && s.id !== "sub.family_plus.month")
    .filter((s) => !(s.id === "extra.tree" && has.tree) && !(s.id === "extra.translation" && has.kk))
    .map((s) => ({
      id: s.id,
      title: s.title,
      titleKo: s.titleKo,
      note: s.id === "sub.family_plus.year" && typeof month === "number" ? `${s.note}. Или помесячно` : s.note,
      priceKzt: book.amounts[s.id] ?? 0,
      ...(s.per ? { per: s.per } : {}),
      ...(s.id === "sub.family_plus.year" && typeof month === "number" ? { alt: { priceKzt: month, per: "/мес" } } : {}),
    }));
}

/** Сколько книг семья уже оплатила (для «вторая книга −20 %» на экране): права на книгу, без них — старый путь. Сбой — 0. */
export async function paidBooksCount(familyId: string): Promise<number> {
  try {
    const store = serverPayments().store;
    const ents = await store.entitlementsOf(familyId);
    const books = ents.filter((e) => e.sku.startsWith("book."));
    if (books.length > 0) return new Set(books.filter((e) => !e.revoked_at).map((e) => e.order_id ?? e.id)).size;
    return (await store.legacyOrders(familyId)).filter((o) => o.product === "digital" || o.product === "print").length;
  } catch {
    return 0;
  }
}

/** Книги (SKU), которые у семьи уже действуют: права, без них — старый путь. Сбой — пусто. */
export async function ownedBookSkus(familyId: string): Promise<string[]> {
  try {
    const store = serverPayments().store;
    const ents = (await store.entitlementsOf(familyId)).filter((e) => e.sku.startsWith("book."));
    if (ents.length > 0) return [...new Set(ents.filter((e) => !e.revoked_at).map((e) => e.sku))];
    return [...new Set((await store.legacyOrders(familyId)).flatMap((o) => legacySkus(o).filter((s) => s.startsWith("book."))))];
  } catch {
    return [];
  }
}

export { PRICE_VERSION };
