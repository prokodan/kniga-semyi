import "server-only";
// S1а (флаг payments_v2): сборка сервиса оплаты для сервера — хранилище (lib/db/payments), провайдер из окружения,
// прайс из таблицы prices (нет таблицы или строк — зеркало миграции), коды общины, совместимость со старым путём.
//
// Окружение:
//   PAY_PROVIDER      — кем платить новые заказы; сейчас только demo (по умолчанию). Настоящий эквайер — новый адаптер.
//   PAY_DEMO_FLOW     — instant (по умолчанию: «оплачено» сразу, тем же путём уведомления) | redirect (страница оплаты демо).
//   DEMO_PAY_SECRET   — подпись уведомлений демо (по умолчанию CRON_SECRET; локально — постоянная строка).
//   COMMUNITY_CODES   — коды общины «akcc:КОД[,akcc:КОД2]» (−15 %). Не задан: вне Production — «akcc:АКНЦ», в Production — кодов нет.
//   PAY_PENDING_MIN   — через сколько минут зависший заказ (created / pending) сверять с провайдером (по умолчанию 15; задание payments.reconcile).
//   HALYK_CLIENT_ID, HALYK_CLIENT_SECRET, HALYK_TERMINAL — S2c-0: адаптер Halyk ePay (все три — иначе не подключён);
//   HALYK_ENV         — test (по умолчанию, тестовый стенд: заказы mode=demo, в Production не подключается) | prod (после договора);
//   HALYK_OAUTH_URL, HALYK_API_URL, HALYK_PAYFORM_JS — переопределить адреса банка (по умолчанию — из документации, providers/halyk.ts).
import { trackNow } from "@/lib/analytics/track";
import { paymentsStore } from "@/lib/db/payments";
import { mailOwner } from "@/lib/mail/recipient";
import { sendAccessAlert } from "@/lib/privacy/server";
import { afterPaid } from "./after-paid";
import { audiobookRefundScopes } from "./audiobook";
import { env } from "@/lib/env";
import { flag } from "@/lib/flags";
import { listedLanguages } from "@/lib/i18n/languages";
import { editionItemFor, usesEditions, type OwnedBook } from "./books";
import { centersOn } from "@/lib/centers/on";
import { centerPrintOf } from "@/lib/centers/print-price";
import { countPaidBooks } from "@/lib/centers/second-book";
import type { Locale } from "@/lib/i18n/locales";
import { defaultPriceBook, findSku, isBookLineSku, lineTitle, PLAN_SKU, planOfSku, PRICE_VERSION, sellable, SKUS, type Edition, type PlanId, type PriceBook, type Right } from "./catalog";
import { PRODUCT_TITLES, type Plan, type SoonExtra } from "./plans";
import { matchCommunityCode, parseCommunityCodes } from "./pricing";
import { LANG_EXTRA_KZT } from "./index";
import { createDemoProvider, type DemoProvider } from "./providers/demo";
import { createHalykProvider, halykConfigFromEnv, type HalykProvider } from "./providers/halyk";
import { effectivePayProvider, PAY_PROVIDER_SETTING } from "./registry";
import { platformStore } from "@/lib/db/staff";
import { consumePromoFor } from "./promo/server";
import { orderWithPromo, promoView, type PromoCtx, type PromoView } from "./promo/checkout";
import { rodHook } from "./rod/server";
import { sumKey } from "./rod/view";
import { paidCardView, type PaidCardView } from "./paid-card";
import { langFailPath, paidPath } from "./paths";
import { startPayment } from "./start";
import { createPayments, legacyAsOrder, PaymentError, planOfOrderRow, type Payments, type Recheck, type ReconcileResult, type RefundPlan, type RightState } from "./service";
import { netPaidKzt, type OrderRow, type PaymentsStore } from "./store";
import { withoutCenterBooks } from "@/lib/centers/lock";
import { KIND_SKU, HOME_COUNTRY, PRINT_KINDS } from "@/lib/print/types";
import { printPartnersOn } from "@/lib/print/on";
import { printPricing, type PrintPayments } from "@/lib/print/price";
import { printCart, tellLowProfit } from "./print-ask";
import { cancelPrintOf, printAfterPaid, printCatchUp, printRun } from "./print-paid";

/** Новый путь оплаты и новые цены (флаг payments_v2; решается окружением). */
export function paymentsV2(): boolean {
  return flag("payments_v2");
}

/** П2 (#1762): цену сверяем перед самой оплатой, новую показываем и просим подтвердить. Решается окружением. П1: печать по живой цене
 *  без сверки не продаём — флаг печати включает её для всех заказов. */
export const priceRecheckOn = (): boolean => paymentsV2() && (flag("price_recheck") || printPartnersOn());

/** П2 (#1055, решение 11.12): первую книгу возвращаем за вычетом скидки второй. Решается окружением. */
export const refundSecondBookOn = (): boolean => paymentsV2() && flag("refund_second_book");

const isProd = () => env.vercelEnv() === "production";

/**
 * Подпись уведомлений демо. S3a: постоянная строка — только вне Production; в Production без DEMO_PAY_SECRET и CRON_SECRET
 * подпись известна всем (строка в открытом репозитории) — любой мог бы «оплатить» заказ поддельным уведомлением. Там — ошибка.
 */
export function demoSecret(): string {
  const s = process.env.DEMO_PAY_SECRET?.trim() || process.env.CRON_SECRET?.trim();
  if (s) return s;
  if (isProd()) throw new Error("payments: в Production нужен DEMO_PAY_SECRET или CRON_SECRET (подпись уведомлений демо)");
  return "kniga-demo-pay-local";
}

/** Прайс на момент: строки prices (последняя по SKU) поверх зеркала миграции; сбой базы — зеркало и предупреждение. */
export async function loadPriceBook(store: PaymentsStore, at: Date = new Date()): Promise<PriceBook> {
  const book = await pricesNow(store, at);
  return printPartnersOn() ? withPrintPrices(book) : book;
}

/**
 * П1 (флаг print_partners_v1): печать в прайсе — цена типовой книги из действующих настроек, а не строка prices: витрина, доплата и «сколько
 * уже уплачено» не спорят с расчётом. Точную цену заказа всё равно считает print-ask.ts. Печать закрыта или не посчиталась — не продаётся.
 */
async function withPrintPrices(book: PriceBook): Promise<PriceBook> {
  const pricing = printPricing();
  const got = await Promise.all(
    PRINT_KINDS.map(async (kind) => {
      const price = await pricing?.estimate({ country: HOME_COUNTRY, kind, copies: 1 }).catch((e: unknown) => {
        console.warn("[payments] цена печати:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
        return null;
      });
      return { sku: KIND_SKU[kind], kzt: price?.state === "ok" ? price.firstKzt : null };
    }),
  );
  const amounts: Record<string, number> = { ...book.amounts };
  const active: Record<string, boolean> = { ...book.active };
  for (const g of got) {
    active[g.sku] = g.kzt !== null;
    if (g.kzt !== null) amounts[g.sku] = g.kzt;
  }
  return { ...book, amounts, active };
}

async function pricesNow(store: PaymentsStore, at: Date): Promise<PriceBook> {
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
  /** 2А (#999): адрес сайта из запроса — по нему после оплаты языка толкаем перевод глав; у уведомления банка — адрес из окружения */
  origin?: string;
  /** 2А: сколько глав встало на перевод после оплаты языка — для ответа семье */
  onLang?: (done: { queued: string[] }) => void;
}

export function demoProvider(o: ServerPaymentsOptions = {}): DemoProvider {
  const flow = process.env.PAY_DEMO_FLOW?.trim() === "redirect" && o.payPage ? "redirect" : "instant";
  return createDemoProvider({ secret: demoSecret(), flow, ...(o.payPage ? { payPageUrl: (i) => o.payPage!(i.orderId) } : {}) });
}

/**
 * S2c-0: адаптер Halyk ePay из окружения; null — HALYK_* не заданы или тестовый стенд в Production (оплата без денег
 * открыла бы права живым семьям — там только HALYK_ENV=prod после договора).
 */
export function halykProvider(): HalykProvider | null {
  const cfg = halykConfigFromEnv(process.env);
  if (!cfg || (isProd() && cfg.env !== "prod")) return null;
  return createHalykProvider(cfg);
}

/** Адаптер можно платить новые заказы: demo — всегда, halyk — если настроен (см. halykProvider). */
export function payProviderAvailable(id: string): boolean {
  if (id === "demo") return true;
  if (id === "halyk") return halykProvider() !== null;
  return false;
}

export function serverPayments(o: ServerPaymentsOptions = {}): Payments & { store: PaymentsStore; demo: DemoProvider } {
  const store = paymentsStore();
  const demo = demoProvider(o);
  const halyk = halykProvider();
  const envName = process.env.PAY_PROVIDER?.trim() || "demo";
  const name = envName === "demo" || payProviderAvailable(envName) ? envName : "demo";
  const svc = createPayments({
    store,
    providers: { demo, ...(halyk ? { halyk } : {}) },
    // А5-1 (staff_v1): выбор суперадминки («Провайдеры») — только зарегистрированный и настроенный адаптер; сбой чтения — PAY_PROVIDER
    defaultProvider: flag("staff_v1") ? () => payProviderNow() : name,
    priceBook: (at) => loadPriceBook(store, at),
    // S3d: после оплаты — событие order_paid, письмо-чек и строка в бот (живые), тревога «двойная оплата»;
    // Л1f: бронь промокода заказа → «оплачено» (до чека: сбой почты не оставит код в брони)
    onPaid: async (order) => {
      await consumePromoFor(order.id);
      // П1 (#2161): печать по расчёту — заказ типографии со снимком. Не завёлся — тревога, и сверка доведёт
      await printAfterPaid(order).catch(async (e: unknown) => {
        console.error(`[payments] заказ печати после оплаты № ${order.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
        await sendAccessAlert(`Печать: заказ № ${order.number} оплачен, а заказ печати не завёлся. Повторим сами в течение часа; не появится — проверьте Админка → Печать.`).catch(() => undefined);
      });
      await afterPaid(order, {
        track: (props) => trackNow("order_paid", order.family_id, props),
        mailReceipt: (params) => mailOwner(order.family_id, "receipt", params),
        ping: (text) => sendAccessAlert(text),
      });
      // В1b (#1493, флаг book_editions): версия книги могла смениться (апгрейд) — главы другого состава на пересборку
      void import("@/lib/book/assemble/refresh").then((m) => m.hookEditionChanged(order.family_id)).catch(() => undefined);
      // 2А (#999, #1900): язык и сказка открываются здесь — и у демо, и когда деньги подтвердил банк, а семья уже закрыла вкладку
      const late = (what: string) => (e: unknown) => console.error(`[payments] ${what} после оплаты № ${order.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
      if (order.items.some((l) => l.sku === "extra.lang")) {
        await import("./lang-paid")
          .then((m) => m.langsAfterPaid(order, o.origin))
          .then((done) => done && o.onLang?.(done))
          .catch(late("язык"));
      }
      if (order.items.some((l) => l.sku === "extra.tale2")) {
        await import("@/lib/tale/access").then((m) => m.grantTaleAccess(order.family_id, "tale2", "purchase", null)).catch(late("сказка"));
      }
      // А4 (флаг audiobook_v1): аудиокнига оплачена — записи через порт А1 (A ждёт подтверждения, B в очереди);
      // П1 (#1602): апгрейд версии — аудиокнига пересобирается бесплатно с новыми главами (возврат — в onRefunded)
      await import("./audiobook-server")
        .then(async (m) => {
          await m.audiobookAfterPaid(order);
          await m.audiobookFollowEdition(order.family_id);
        })
        .catch((e: unknown) => console.warn(`[payments] аудиокнига после оплаты № ${order.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`));
    },
    // П2 (#1604): возврат доплаты или версии — версия книги сменилась: главы всех рассказчиков на пересборку (тот же хук, что у onPaid)
    onRefunded: async (order) => {
      // П1: деньги вернул банк — типография не должна печатать; после нашего возврата заказ уже отменён
      if (printRun(order)) await stopPrint(order);
      if (!order.items.some((l) => /^(?:book\.(?:short|standard|full)|upgrade\.[a-z]+\.[a-z]+)$/.test(l.sku))) return;
      void import("@/lib/book/assemble/refresh").then((m) => m.hookEditionChanged(order.family_id)).catch(() => undefined);
      // П1 (#1602): аудиокнига следует за версией книги — главы Полной убираются, отметка «добавились главы» снимается
      await (await import("./audiobook-server")).audiobookFollowEdition(order.family_id);
    },
    // Р6а (флаг rod_discount): скидка и зачёт Рода; флаг выключен — undefined, цены как раньше
    rod: rodHook(),
    // П1 (флаг print_partners_v1): цена печати — из расчёта печати; выключен — печать по прайсу, как раньше
    ...(printPartnersOn() ? { print: printCart, printLow: tellLowProfit } : {}),
    printCancel: async (order, i) => (printRun(order) ? (await cancelPrintOf(order, { side: "us", reason: i.reason, by: i.by, key: `refund:${order.id}` })).r : "none"),
    centerPrint: centersOn() ? centerPrintOf : undefined,
    priceRecheck: priceRecheckOn(),
    countBooks: countPaidBooks,
    buyerFamilies: refundSecondBookOn() ? async (familyId) => (await import("./second-book")).buyerFamilies(familyId) : undefined,
    alert: async (_key, text) => void (await sendAccessAlert(text)),
    // Х1 (#1526): возврат аудиокниги — до подтверждения «Книги вслух»; возврат прошёл — сборка останавливается
    // П1 (#1598): по позициям заказа — язык и дорожки (возврат за второй язык не трогает первый), регион — семьи;
    // П1 (#1603): «диктор начал» — по первой подтверждённой озвучке (переозвучка возврат заново не открывает)
    audiobookRefund: {
      blocked: async (order) => {
        const ab = await import("@/lib/audiobook");
        const region = await familyDataRegion(order.family_id);
        for (const x of audiobookRefundScopes(order.items)) if (await ab.narratorStarted(order.family_id, { region, lang: x.lang, redo: x.kind === "redo" })) return true;
        return false;
      },
      stopped: async (order) => {
        const ab = await import("@/lib/audiobook");
        const region = await familyDataRegion(order.family_id);
        for (const x of audiobookRefundScopes(order.items)) await ab.stopRefunded(order.family_id, { region, lang: x.lang, tracks: x.tracks, redo: x.kind === "redo" });
      },
    },
  });
  return { ...svc, store, demo };
}

/** Деньги уже вернули. Печать остановить не вышло (её уже печатают) — решает человек. */
async function stopPrint(order: OrderRow): Promise<void> {
  const r = await cancelPrintOf(order, { side: "system", reason: "refund", by: "system:refund", key: `refunded:${order.id}` }).catch((e: unknown) => {
    console.error(`[payments] отмена печати после возврата № ${order.number}: ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
    return null;
  });
  // брак и доставленную книгу возвращают осознанно: там отменять нечего
  if (r && (r.r !== "refused" || ["defect", "sent", "delivered"].includes(r.row?.status ?? ""))) return;
  await sendAccessAlert(`Печать: деньги за заказ № ${order.number} возвращены, а печать не отменилась. Проверьте: Админка → Печать.`).catch(() => undefined);
}

/**
 * П1 (docs/v3/PRINT.md §6): отменить печать и вернуть за неё деньги — зовёт админка печати через порт printPayments(). Сначала «Отменён», потом
 * деньги; повтор доводит возврат, который не прошёл. В заказе есть и другое (сказка, язык) — возвращаем только строку печати.
 */
export const cancelPrintOrder: PrintPayments["cancel"] = async (o) => {
  const { printOrders } = await import("@/lib/db/print/orders");
  const p = serverPayments();
  const row = await printOrders()?.get(o.printOrderId);
  const order = row?.order_id ? await p.getStatus(row.order_id) : null;
  if (!order || !printRun(order)) return { ok: false, code: "not_found" };
  if ((await cancelPrintOf(order, { side: "us", reason: o.reason, by: o.by, key: o.key })).r === "refused") return { ok: false, code: "not_allowed" };
  const refundKzt = Math.min(netPaidKzt(order), printRun(order)!.totalKzt);
  if (order.mode === "promo" || order.status === "refunded" || refundKzt <= 0) return { ok: true, refundKzt: 0 };
  // часть уже вернули этой же отменой — второй раз ту же строку не возвращаем
  if ((await p.store.refundsOf(order.id)).some((r) => r.status === "done" && r.reason_code === PRINT_CANCEL)) return { ok: true, refundKzt: 0 };
  try {
    await p.refund(order.id, PRINT_CANCEL, refundKzt, o.by.slice(0, 80));
    return { ok: true, refundKzt };
  } catch (e) {
    console.error(`[payments] возврат за печать № ${order.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return { ok: false, code: "refund_failed" };
  }
};
const PRINT_CANCEL = "print_cancel";

/** П1 (#1598): регион данных семьи для порта аудиокниги (без regions_v1 / не в индексе — null: регион по умолчанию). */
export async function familyDataRegion(familyId: string): Promise<string | null> {
  const { regionsRouting } = await import("@/lib/db");
  if (!regionsRouting()) return null;
  const { regionForFamily } = await import("@/lib/db/region-index");
  return regionForFamily(familyId).catch(() => null);
}

/** Провайдер новых заказов сейчас: выбор суперадминки → PAY_PROVIDER → demo (lib/payments/registry.ts). */
export async function payProviderNow(): Promise<string> {
  const choice = await platformStore()
    ?.getSetting(PAY_PROVIDER_SETTING)
    .catch(() => null);
  return effectivePayProvider(choice, process.env.PAY_PROVIDER, payProviderAvailable);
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

export async function paidBookView(familyId: string, locale: Locale = "ru"): Promise<PaidBookView | null> {
  try {
    const p = serverPayments();
    const ents = await p.store.entitlementsOf(familyId);
    let order: OrderRow | null = await p.paidBookOrder(familyId);
    if (!order && !ents.some((e) => e.sku.startsWith("book."))) {
      const legacy = (await p.store.legacyOrders(familyId)).filter((o) => o.product === "digital" || o.product === "print").at(-1);
      order = legacy ? legacyAsOrder(legacy) : null;
    }
    if (!order) return null;
    const book = order.items.find((l) => isBookLineSku(l.sku));
    return { planId: planOfOrderRow(order), title: book ? lineTitle(book, locale) : "Книга", amountKzt: order.amount_kzt, orderId: order.id, number: order.number || null };
  } catch (e) {
    console.warn("[payments] оплаченная книга:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** 2А: карточка на странице книги после возврата из банка (последний заказ семьи); сбой — без карточки, книга открывается. */
export async function paidCard(familyId: string, locale: Locale): Promise<PaidCardView | null> {
  try {
    return paidCardView(await serverPayments().store.ordersOf(familyId), locale);
  } catch (e) {
    console.warn("[payments] карточка после оплаты:", e instanceof Error ? e.message : e);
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

/** Через сколько минут сверять зависший заказ с провайдером: PAY_PENDING_MIN, по умолчанию 15, не меньше 1. */
export function pendingAfterMin(raw: string | undefined = process.env.PAY_PENDING_MIN): number {
  const n = Number(raw?.trim());
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 15;
}

/** Сверка зависших заказов (задание payments.reconcile): статус у провайдера → paid / failed, права, expired. */
export async function reconcilePayments(): Promise<ReconcileResult> {
  const done = await serverPayments().reconcile({ pendingAfterMin: pendingAfterMin() });
  // П1 (#2161): оплаченная печать без заказа печати — заводим. Возвращаемые очередь не отдаёт
  await serverPayments().store.printQueue(500).then((list) => printCatchUp(list)).catch((e: unknown) => console.error("[payments] сверка печати:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
  // 2А (#1910): адреса печати, которые больше не нужны, — стереть; сбой сверку оплат не роняет
  await (await import("./delivery-server")).eraseStaleDeliveries().catch((e: unknown) => console.error("[payments] стирание адресов:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
  return done;
}

/**
 * В1c (флаг book_editions): версия основной книги семьи по действующим правам — short / standard / full; книги без версии,
 * не оплачена или сбой базы — null (до оплаты действует только бесплатная глава «Корни»; профиль — content/editions.ts, В1a).
 */
export async function familyEdition(familyId: string): Promise<Edition | null> {
  try {
    return await serverPayments().editionOf(familyId);
  } catch (e) {
    console.warn("[payments] версия книги:", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * П2 (#1055): сколько вернём по заказу и сколько удержим за скидку второй книги — для экранов до возврата. Флаг выключен — null.
 * Сбой — тоже null: экран без суммы, сам возврат сверит её заново.
 */
export async function refundPlanOf(orderId: string): Promise<RefundPlan | null> {
  if (!refundSecondBookOn()) return null;
  try {
    const p = serverPayments();
    const order = await p.getStatus(orderId);
    return order ? await p.refundPlan(order) : null;
  } catch (e) {
    console.warn("[payments] сумма возврата:", e instanceof Error ? e.message : e);
    return null;
  }
}

/**
 * В1c (флаг book_editions): SKU основной книги, который продаём семье вместо цифрового тарифа `sku` (book.digital.*):
 * книга ещё не куплена или уже с версией — версия книги (book.short…) или апгрейд upgrade.<сейчас>.<до>; книга без версии
 * (оплачена до флага), печать, допы, флаг выключен — `sku` как есть (байт в байт как сейчас).
 */
export async function editionBookSku(family: { id: string; labs?: readonly string[] | null }, sku: string, p: Payments = serverPayments()): Promise<string> {
  const plan = planOfSku(sku);
  if (!plan || !sku.startsWith("book.digital.") || !flag("book_editions", { familyId: family.id, labs: family.labs ?? null })) return sku;
  const owned = await p.ownedBooksOf(family.id);
  return usesEditions(owned) ? (editionItemFor(plan, owned) ?? sku) : sku;
}

/** Действующие у семьи книги (SKU, уплаченное, ключ книги): по ним — доплата за повышение и зачёт при печати. Сбой — пусто. */
export async function ownedBooks(familyId: string): Promise<OwnedBook[]> {
  try {
    return await serverPayments().ownedBooksOf(familyId);
  } catch {
    return [];
  }
}

/**
 * #997: сколько РАЗНЫХ книг оплатил плательщик этой семьи в ДРУГИХ семьях: семья, ссылкой которой создана эта книга
 * («Записать книгу для ещё одного родственника»), и другие семьи того же плательщика. Нет связи или сбой — 0.
 * Это единственный вход «сколько книг уже оплачено» для цены: заказ, экран оплаты и экран тарифов.
 * А6-2 (#1114 п. 4, флаг regions_v1): книги плательщика могут быть в другом регионе — их список в глобальном индексе
 * плательщиков (payer_index), число оплаченных книг там — подписанным запросом к региону (только число).
 */
export async function payerBooksOf(familyId: string): Promise<number> {
  try {
    return await readPayerBooks(familyId, ownedBooks);
  } catch (e) {
    console.warn("[payments] книги плательщика:", e instanceof Error ? e.message : e);
    return 0;
  }
}

async function readPayerBooks(familyId: string, read: (id: string) => Promise<OwnedBook[]>): Promise<number> {
  // И2 (books_nav): у книги есть аккаунт — считаем по нему, откуда бы её ни начали; без аккаунта — по связи, как раньше
  const byAccount = flag("books_nav") ? await (await import("./second-book")).accountBooksFor(familyId) : null;
  if (byAccount !== null) return byAccount;
  const others = await withoutCenterBooks(await serverPayments().store.payerGroup(familyId));
  let sum = (await Promise.all(others.map(async (id) => countPaidBooks(id, await read(id))))).reduce((n, k) => n + k, 0);
  if (flag("regions_v1")) sum += await payerBooksElsewhere(familyId, new Set(others));
  return sum;
}

/**
 * П2 (#1762, флаг price_recheck): сколько неоплаченный заказ стоит СЕЙЧАС; null — столько же (или сверять нечего). Книги плательщика
 * читаем строго: «не узнали» — не «скидки нет», иначе сбой базы поднял бы цену. Не посчиталось — платим по цене заказа, как без флага.
 */
export async function recheckOrder(p: Payments, order: OrderRow): Promise<Recheck | null> {
  if (!priceRecheckOn()) return null;
  try {
    return await p.recheck(order, { payerBooks: await readPayerBooks(order.family_id, (id) => p.ownedBooksOf(id)) });
  } catch (e) {
    if (e instanceof PaymentError) throw e;
    console.warn(`[payments] пересчёт заказа № ${order.number}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

/** П2 (#1762): согласие на новую цену — новый заказ на ту же корзину за expectKzt (прежний закрыт). */
export async function reissueOrder(p: Payments, order: OrderRow, expectKzt: number): Promise<OrderRow> {
  const next = (await p.reissue(order, { payerBooks: await readPayerBooks(order.family_id, (id) => p.ownedBooksOf(id)), expectKzt })).order;
  // 2А (#1910): адрес печати — за новым заказом; не переехал — его спросит кабинет книги
  await (await import("./delivery-server")).moveDelivery(order, next).catch((e: unknown) => console.error("[payments] перенос адреса:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
  return next;
}

/** Сколько РАЗНЫХ книг оплачено в этих семьях (база текущей области запроса). */
export async function paidBooksIn(families: readonly string[]): Promise<number> {
  const counts = await Promise.all(families.map(async (id) => countPaidBooks(id, await ownedBooks(id))));
  return counts.reduce((sum, n) => sum + n, 0);
}

/** #1114 п. 4: книги группы плательщика из глобального индекса, которых нет в family_payers этой базы, — по регионам. */
async function payerBooksElsewhere(familyId: string, known: ReadonlySet<string>): Promise<number> {
  const { payerIndex } = await import("@/lib/db/region-index");
  const group = (await payerIndex()?.group(familyId.toLowerCase())) ?? [];
  return paidBooksByRegion(group.filter((m) => !known.has(m.familyId)));
}

/** Сколько РАЗНЫХ книг оплачено в семьях, разбросанных по регионам: свой регион — своей базой, другой — подписанным запросом. */
export async function paidBooksByRegion(families: readonly { familyId: string; region: string }[]): Promise<number> {
  if (!families.length) return 0;
  const [{ familyRegion }, { remotePaidBooks }] = await Promise.all([import("@/lib/db/region-scope"), import("@/lib/regions/peer-server")]);
  const byRegion = new Map<string, string[]>();
  for (const m of families) byRegion.set(m.region, [...(byRegion.get(m.region) ?? []), m.familyId]);
  let sum = 0;
  for (const [region, ids] of byRegion) sum += region === familyRegion() ? await paidBooksIn(ids) : await remotePaidBooks(region, ids, paidBooksIn);
  return sum;
}

/** Сколько РАЗНЫХ книг уже оплачено (для «вторая книга −20 %» на экране): свои плюс книги плательщика (#997); повышение тарифа и печать при цифре не в счёт. Сбой — 0. */
export async function paidBooksCount(familyId: string): Promise<number> {
  const own = await ownedBooks(familyId);
  return (await countPaidBooks(familyId, own).catch(() => 0)) + (await payerBooksOf(familyId));
}

/**
 * #997: связать новую семью с плательщиком — семьёй, ссылкой которой её создали. Только с payments_v2; сбой не мешает созданию книги.
 * Скидку «вторая книга» это даёт лишь после оплаты первой книги плательщиком (считается при расчёте цены, не здесь).
 */
export async function linkPayer(familyId: string, payerFamilyId: string): Promise<boolean> {
  if (!paymentsV2()) return false;
  try {
    return await serverPayments().store.linkPayer(familyId, payerFamilyId);
  } catch (e) {
    console.warn("[payments] связь с плательщиком:", e instanceof Error ? e.message : e);
    return false;
  }
}

/** Цена языка книги: с payments_v2 — из прайса (extra.lang), иначе константа старого пути. */
export async function langPriceKzt(): Promise<number> {
  if (!paymentsV2()) return LANG_EXTRA_KZT;
  const book = await loadPriceBook(serverPayments().store);
  return book.amounts["extra.lang"] ?? LANG_EXTRA_KZT;
}

/**
 * #983: покупка языка книги через заказ extra.lang (meta.lang) → платёж → уведомление → право extra.lang.<код>.
 * Демо проводит платёж сразу (instant); провайдеру с редиректом нужна двухшаговая покупка — язык применяется после
 * уведомления или сверки (docs/v3/PAYMENTS.md §8). Повтор в ту же минуту и уже купленный язык — тот же заказ.
 * Л8e (A-04, #1397, флаг promo_v1): promo — проверенный промокод (startPromo ручки): заказ тем же orderWithPromo, что у оплаты
 * книги и подарка (бронь, лимиты, одна лучшая скидка); ключ идемпотентности отличается — заказ с кодом и без него разные.
 */
export async function buyLang(i: {
  familyId: string;
  token: string;
  lang: string;
  origin: string;
  promo?: PromoCtx | null;
  /** Р6б: сумма с экрана (экраны с Родом) */
  expectKzt?: number;
  /** 2А (#999): заказ принят, деньги ещё не взяты — здесь ручка записывает согласие семьи */
  beforePay?: () => Promise<void>;
  onLang?: ServerPaymentsOptions["onLang"];
}): Promise<{ orderId: string; amountKzt: number; demo: boolean; repeated: boolean; redirectUrl: string | null; promo?: PromoView }> {
  // Л2b-1: право extra.lang.<код> — для любого языка слоя book реестра (ru, kk, ko, en, uk); незнакомый код — не продаём
  if (!isBookLangCode(i.lang)) throw PaymentError.of("unknown_sku", "api.pay.noLang");
  const enc = encodeURIComponent(i.token);
  const p = serverPayments({ payPage: (id) => `/checkout/${enc}/pay?order=${id}`, origin: i.origin, ...(i.onLang ? { onLang: i.onLang } : {}) });
  // Ц9: язык уже оплатил центр с баланса, а в книгу он не встал (сбой посередине) — добавляем без второй оплаты
  const bought = (await p.store.entitlementsOf(i.familyId)).some((e) => e.sku === `extra.lang.${i.lang}` && e.source === "org" && !e.revoked_at);
  if (bought) {
    await i.beforePay?.();
    return { orderId: "", amountKzt: 0, demo: false, repeated: true, redirectUrl: null };
  }
  const cart = {
    familyId: i.familyId,
    items: [{ sku: "extra.lang", meta: { lang: i.lang } }],
    idempotencyKey: `lang:${i.familyId}:${i.lang}:${i.promo ? `p${i.promo.codeId.slice(0, 8)}:` : ""}${Math.floor(Date.now() / 60_000)}${sumKey(i.expectKzt)}`,
    ...(i.expectKzt !== undefined ? { expectKzt: i.expectKzt } : {}),
  };
  const r = i.promo ? await orderWithPromo(p, i.promo, cart) : await p.createOrder(cart);
  await i.beforePay?.();
  const { order, redirectUrl } = await startPayment(p, r.order, { origin: i.origin, paid: paidPath(i.token), failed: langFailPath(i.token, i.lang) });
  if (order.status !== "paid" && !redirectUrl) throw PaymentError.of("not_paid", "api.pay.failed");
  return { orderId: order.id, amountKzt: order.amount_kzt, demo: order.mode === "demo", repeated: !r.created, redirectUrl: order.status === "paid" ? null : redirectUrl, ...("promo" in r && r.promo ? { promo: r.promo as PromoView } : {}) };
}

/** Л8e (A-04): расчёт языка книги с промокодом для экрана — тот же расчёт, что у заказа; итог и строка промокода. */
export async function previewLang(i: { familyId: string; lang: string; promo: PromoCtx }): Promise<{ amountKzt: number; discountKzt: number; promo: PromoView }> {
  if (!isBookLangCode(i.lang)) throw PaymentError.of("unknown_sku", "api.pay.noLang");
  const q = await serverPayments().preview({ familyId: i.familyId, items: [{ sku: "extra.lang", meta: { lang: i.lang } }], promo: i.promo.offer });
  return { amountKzt: q.amountKzt, discountKzt: q.discountKzt, promo: promoView(i.promo, q) };
}

/** Л2b-1: код языка книги из реестра (слой book) — что можно продать правом extra.lang.<код>. */
function isBookLangCode(lang: string): boolean {
  return (listedLanguages("book") as readonly string[]).includes(lang);
}

export { PRICE_VERSION };
