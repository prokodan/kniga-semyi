import "server-only";
// А4 (флаг audiobook_v1, решения Данила 18–19.12, #1518): продажа допа «Аудиокнига» на сервере — тот же путь, что у языка
// книги (buyLang): заказ в orders → платёж (демо проводит сразу) → уведомление → права entitlements → записи аудиокниги через
// порт А1 — адаптер lib/audiobook (syncAudiobooks: A — «ждёт подтверждения», B — «в очереди»). Промокод — тем же orderWithPromo (одна лучшая скидка).
//   base — extra.audiobook на основном языке книги (первый язык книги семьи);
//   lang — extra.audiobook.lang на следующем языке книги (после основного);
//   redo — extra.audiobook.redo на языке, где первичная озвучка A готова (порт: narrated).
// Продаётся только при payments_v2 и audiobook_v1 у семьи; языки — языки книги семьи из реестра (familyBookLangs).
import { flagFor } from "@/lib/source-flag";
import { env } from "@/lib/env";
import { familyBookLangs, familyBookLangsById } from "@/lib/pipeline/book-langs";
import { hasVoice } from "@/lib/i18n/languages";
import type { Family } from "@/lib/types";
import {
  AUDIOBOOK_LANG_SKU,
  AUDIOBOOK_REDO_SKU,
  AUDIOBOOK_SKU,
  audiobookItem,
  audiobookOffers,
  audiobookOpens,
  audiobookRightsOf,
  isAudiobookSku,
  narrationLangs,
  type AudiobookKind,
  type AudiobookOffer,
  type AudiobookRights,
} from "./audiobook";
import type { AudiobookSalePort } from "./audiobook-port";
import { sumKey } from "./rod/view";
import { orderWithPromo, promoView, type PromoCtx, type PromoView } from "./promo/checkout";
import { familyDataRegion, loadPriceBook, paymentsV2, serverPayments } from "./server";
import { PaymentError } from "./service";
import type { OrderRow } from "./store";

type FamilyLike = Pick<Family, "id" | "source"> & { book_langs?: readonly string[] | null; labs?: string[] | null };

/** Доп продаётся этой семье: новый путь оплаты (orders) и флаг audiobook_v1. */
export function audiobookOn(family: FamilyLike): boolean {
  return paymentsV2() && flagFor("audiobook_v1", { familyId: family.id, labs: family.labs ?? [], source: family.source });
}

/**
 * Адаптер порта А1 (lib/audiobook, таблица audiobooks; #1523). Одна строка на семью × дорожку × язык:
 *   первичная — create (или та же строка) → paid: A «ждёт подтверждения», B «в очереди» (и сборка); строка уже дальше
 *   «ждёт оплаты» — ничего (повтор);
 *   переозвучка A — redo (готово / ошибка → снова «ждёт подтверждения»), если оплаченных переозвучек языка больше, чем
 *   redo_count строки (повторный вызов той же покупки — ничего);
 *   narrated — языки, где строка A «готово» (переозвучка не ждёт).
 */
export function a1AudiobookSale(opts: { origin?: string } = {}): AudiobookSalePort {
  // П1 (#1597): без origin запроса (оплата уведомлением) — адрес сайта: пересборка PDF с QR аудиокниги толкает тик
  const o = { origin: opts.origin || env.prodUrl() || undefined };
  return {
    async open(i) {
      const ab = await import("@/lib/audiobook");
      const row = await ab.create({ familyId: i.familyId, track: i.track, lang: i.lang, edition: i.edition });
      // Х1 (#1526): после возврата та же строка оплачивается заново
      if (row.status === "awaiting_payment" || (row.status === "failed" && row.error === "refunded")) {
        await ab.paid(i.familyId, row.id, o);
        return;
      }
      if (i.reason !== "redo" || i.track !== "A") return;
      const done = (await redoCountOf(i.familyId, row.id)) ?? 0;
      if ((i.redoN ?? 1) <= done) return;
      if (row.status !== "ready" && row.status !== "failed") return; // продажа не пускает переозвучку до готовой первичной
      await ab.redo(i.familyId, row.id, { ...o, edition: i.edition });
    },
    async narrated(familyId) {
      const ab = await import("@/lib/audiobook");
      return (await ab.status(familyId)).filter((v) => v.track === "A" && v.status === "ready").map((v) => v.lang);
    },
  };
}

/** redo_count строки (вид экрана его не отдаёт) — из хранилища А1. */
async function redoCountOf(familyId: string, id: string): Promise<number | null> {
  const { audiobookStore } = await import("@/lib/db/audiobook");
  return (await audiobookStore()?.get(familyId, id))?.redo_count ?? null;
}

// Тесты правил продажи подменяют порт памятью (memoryAudiobookSale); в приложении — адаптер А1.
const g = globalThis as unknown as { __audiobookSale?: AudiobookSalePort };
export function audiobookSalePort(o: { origin?: string } = {}): AudiobookSalePort {
  return g.__audiobookSale ?? a1AudiobookSale(o);
}
/** Только тесты: подменить порт (null — вернуть адаптер А1). */
export function setAudiobookSalePort(port: AudiobookSalePort | null): void {
  if (port) g.__audiobookSale = port;
  else delete g.__audiobookSale;
}

/** Цены допа из каталога (prices; без базы — зеркало миграции). */
export async function audiobookPrices(): Promise<{ base: number; lang: number; redo: number }> {
  const book = await loadPriceBook(serverPayments().store);
  return { base: book.amounts[AUDIOBOOK_SKU] ?? 0, lang: book.amounts[AUDIOBOOK_LANG_SKU] ?? 0, redo: book.amounts[AUDIOBOOK_REDO_SKU] ?? 0 };
}

/** Права аудиокниги семьи по действующим entitlements; основной язык права без строки заказа — первый язык книги. */
export async function audiobookRights(familyId: string, fallbackMain: string | null = null): Promise<AudiobookRights> {
  const store = serverPayments().store;
  const [ents, orders] = await Promise.all([store.entitlementsOf(familyId), store.ordersOf(familyId)]);
  return audiobookRightsOf(ents, orders, new Date(), fallbackMain);
}

/** Ц9: аудиокнигу купил центр с баланса (право source = org без заказа) — её основной язык = первый язык книги. */
async function centerMain(familyId: string): Promise<string | null> {
  const ents = await serverPayments().store.entitlementsOf(familyId);
  return ents.some((e) => e.sku === AUDIOBOOK_SKU && e.source === "org" && !e.revoked_at) ? ((await familyBookLangsById(familyId))[0] ?? null) : null;
}

/**
 * Записи аудиокниги по правам семьи — через порт А1, идемпотентно (зовётся после оплаты и может зваться повторно: права —
 * правда, запись досоздаётся). Главы — по версии книги на момент вызова. fallbackMain (Ц9) — основной язык права без заказа.
 */
export async function syncAudiobooks(familyId: string, port: AudiobookSalePort = audiobookSalePort(), fallbackMain: string | null = null): Promise<number> {
  const rights = await audiobookRights(familyId, fallbackMain ?? (await centerMain(familyId)));
  const opens = audiobookOpens(rights);
  if (opens.length === 0) return 0;
  const edition = await serverPayments()
    .editionOf(familyId)
    .catch(() => null);
  for (const o of opens) await port.open({ familyId, edition, ...o });
  return opens.length;
}

/** После оплаты (onPaid сервиса): заказ с аудиокнигой → записи через порт. Сбой не ломает оплату (права уже выданы). */
export async function audiobookAfterPaid(order: Pick<OrderRow, "family_id" | "items">): Promise<void> {
  if (!order.items.some((l) => isAudiobookSku(l.sku))) return;
  await syncAudiobooks(order.family_id);
}

/**
 * П1 (#1602): после оплаты и после возврата — аудиокнига следует за текущей версией книги (апгрейд — новые главы бесплатно,
 * возврат доплаты — главы убираются). Без строк аудиокниги / без версии — ничего. Сбой не ломает оплату и возврат.
 */
export async function audiobookFollowEdition(familyId: string, origin?: string): Promise<number> {
  const edition = await serverPayments()
    .editionOf(familyId)
    .catch(() => null);
  if (!edition) return 0;
  const ab = await import("@/lib/audiobook");
  const region = await familyDataRegion(familyId);
  return ab.followEdition(familyId, edition, { region, origin: origin || env.prodUrl() || undefined }).catch((e: unknown) => {
    console.warn(`[audiobook] версия книги: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return 0;
  });
}

/** Экран «Тариф и покупки» / «Дополнения»: что у семьи есть и что можно докупить. */
export interface AudiobookShop {
  rights: AudiobookRights;
  offers: AudiobookOffer[];
  /** Языки дорожки A с первичной озвучкой (основной первым) */
  langs: string[];
}

export async function audiobookShop(family: FamilyLike): Promise<AudiobookShop> {
  const bookLangs = familyBookLangs(family);
  const [rights, prices, narrated] = await Promise.all([audiobookRights(family.id, bookLangs[0] ?? null), audiobookPrices(), audiobookSalePort().narrated(family.id)]);
  return { rights, offers: audiobookOffers({ bookLangs, rights, narrated, prices }), langs: narrationLangs(rights) };
}

/** Позиция, которую можно продать этой семье, или ошибка с текстом для семьи (ключ словаря). */
async function sellableItem(family: FamilyLike, kind: AudiobookKind, lang: string): Promise<{ sku: string; meta: { lang: string } }> {
  if (!audiobookOn(family)) throw PaymentError.of("not_sellable", "api.ab.off");
  const bookLangs = familyBookLangs(family) as readonly string[];
  if (kind === "base") {
    // основной язык — первый язык книги семьи
    if (lang !== bookLangs[0]) throw PaymentError.of("not_sellable", "api.ab.badLang");
  } else if (kind === "lang") {
    // ТР4 (#1524): язык без диктора (слой голоса реестра) дорожку A не продаёт
    if (!bookLangs.includes(lang) || !hasVoice(lang)) throw PaymentError.of("not_sellable", "api.ab.badLang");
  } else {
    // переозвучка — только на языке, где первичная озвучка A уже готова (порт А1); «нет первичной покупки» решает сервис
    const rights = await audiobookRights(family.id, bookLangs[0] ?? null);
    if (narrationLangs(rights).includes(lang) && !(await audiobookSalePort().narrated(family.id)).includes(lang)) {
      throw PaymentError.of("not_sellable", "api.ab.notNarrated");
    }
  }
  return audiobookItem(kind, lang);
}

/**
 * Покупка допа: заказ → платёж (демо — сразу, тем же путём уведомления) → права → записи аудиокниги (onPaid → syncAudiobooks).
 * Повтор в ту же минуту и уже купленное — тот же заказ (repeated). Промокод — проверенный startPromo ручки.
 */
export async function buyAudiobook(i: {
  family: FamilyLike;
  token: string;
  kind: AudiobookKind;
  lang: string;
  origin: string;
  promo?: PromoCtx | null;
  /** Р6б: сумма с экрана (экраны с Родом) */
  expectKzt?: number;
}): Promise<{ orderId: string; amountKzt: number; demo: boolean; repeated: boolean; promo?: PromoView }> {
  const item = await sellableItem(i.family, i.kind, i.lang);
  const p = serverPayments();
  const cart = {
    familyId: i.family.id,
    items: [item],
    idempotencyKey: `ab:${i.kind}:${i.family.id}:${i.lang}:${i.promo ? `p${i.promo.codeId.slice(0, 8)}:` : ""}${Math.floor(Date.now() / 60_000)}${sumKey(i.expectKzt)}`,
    ...(i.expectKzt !== undefined ? { expectKzt: i.expectKzt } : {}),
    audiobookMain: familyBookLangs(i.family)[0] ?? null,
  };
  const r = i.promo ? await orderWithPromo(p, i.promo, cart) : await p.createOrder(cart);
  let order = r.order;
  if (order.status === "created" || order.status === "pending") {
    const t = encodeURIComponent(i.token);
    const start = await p.createPayment(order, {
      returnUrl: `${i.origin}/extras/${t}`,
      failUrl: `${i.origin}/checkout/${t}/plan`,
      resultUrl: `${i.origin}/api/payments/webhook/${order.provider}`,
    });
    order = start.order;
    if (start.confirmation) {
      const w = await p.handleWebhook(order.provider, start.confirmation.rawBody, start.confirmation.signature);
      if (!w.ok) throw new Error(`payments: уведомление демо не принято (${w.code})`);
      order = (await p.getStatus(order.id)) ?? order;
    }
  }
  if (order.status !== "paid") throw PaymentError.of("not_paid", "api.pay.failed");
  // права — правда: запись аудиокниги досоздаётся и при повторе (onPaid мог не дойти до порта)
  await syncAudiobooks(i.family.id, audiobookSalePort({ origin: i.origin })).catch((e: unknown) => console.warn(`[audiobook] записи после оплаты: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`));
  return { orderId: order.id, amountKzt: order.amount_kzt, demo: order.mode === "demo", repeated: !r.created, ...("promo" in r && r.promo ? { promo: r.promo as PromoView } : {}) };
}

/** Расчёт с промокодом для экрана — тот же расчёт, что у заказа. */
export async function previewAudiobook(i: { family: FamilyLike; kind: AudiobookKind; lang: string; promo: PromoCtx }): Promise<{ amountKzt: number; discountKzt: number; promo: PromoView }> {
  const item = await sellableItem(i.family, i.kind, i.lang);
  const q = await serverPayments().preview({ familyId: i.family.id, items: [item], promo: i.promo.offer });
  return { amountKzt: q.amountKzt, discountKzt: q.discountKzt, promo: promoView(i.promo, q) };
}
