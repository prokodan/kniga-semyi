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
//   refund        — provider.refund → refunded + снять entitlements заказа. Т12 (#1126): refund(orderId, reason, amountKzt?) —
//                   сумма меньше остатка = ЧАСТИЧНЫЙ возврат: строка refunds, orders.refunded_kzt, статус partially_refunded,
//                   права остаются (что осталось оплаченным — остаётся); остаток до нуля — refunded + снять права. Зачёт при
//                   печати после цифры считается от остатка (netPaidKzt), «вторая книга» — пока право на книгу действует.
//   rightState    — что куплено: «active» | «revoked» | «none» (none — у семьи нет строк этого права: вызывающий может
//                   прочитать старый путь demo_orders для совместимости).
//   Т3: повышение тарифа цифры — доплата разницы, печать после цифры — зачёт (books.ts, pricing.ts), язык книги — заказ
//   extra.lang с правом extra.lang.<код>; reconcile — сверка зависших заказов (задание lib/jobs payments.reconcile).
//   S3d: одно списание (#1013) — один открытый заказ на (семья, товар): повторное открытие возвращает тот же заказ, другая
//   корзина на тот же товар закрывает прежний; поздняя оплата заказа, который уже перекрыт другой оплатой того же товара, —
//   «двойная оплата»: без прав, автоматический возврат и тревога. Статус печати (#1015): возврат печати после передачи в
//   типографию запрещён (кроме брака). onPaid — событие order_paid и письмо-чек (#985, #995, #1000) один раз на заказ.
//   В1c (флаг book_editions): версия книги — SKU book.short / book.standard / book.full; апгрейд upgrade.<от>.<до> выдаёт право
//   на версию «до» (grantSkuOf), доплата — разница цен каталога; книга и её апгрейд — один товар (один открытый заказ, зачёт,
//   возврат «сначала позднейший»); editionOfRights / editionOf — версия книги семьи по действующим правам.
//   А4 (флаг audiobook_v1): аудиокнига — extra.audiobook (основной язык), extra.audiobook.lang / .redo (meta.lang) с правом
//   на язык; «уже есть», «сначала основной язык», «переозвучка — после первичной» — правила lib/payments/audiobook.ts.
//   П1 (флаг print_partners_v1, #2161): печать продаётся по расчёту печати (deps.print → lib/payments/print-ask.ts), строка заказа помнит страну,
//   тираж, файл и номер расчёта; оплачено → заказ печати со снимком (print-paid.ts); возврат денег сначала отменяет заказ печати.
import { createHash } from "node:crypto";
import { AUDIOBOOK_SKU, audiobookBlock, audiobookRightsOf, isAudiobookSku } from "./audiobook";
import { translate, type Key, type Vars } from "@/lib/i18n/translate";
import { bookRelation, digitalRank, distinctBooks, isPrintSku, upgradeRelation, type OwnedBook } from "./books";
import { editionOfSku, findSku, grantSkuOf, isBookLineSku, isBookSku, isUpgradeSku, planOfSku, rightsOf, sellable, skuTitle, type Edition, type PriceBook, type Right } from "./catalog";
import type { PaymentProvider } from "./port";
import { PricingError, quote, type CenterPrintOffer, type PrintOffer, type Quote, type QuoteInput, type QuoteLine } from "./pricing";
import type { PromoOffer } from "./promo/rules";
import type { RodHook } from "./rod/service";
import { formatKzt } from "./plans";
import { cartOfLines, whyChanged, type PriceChange } from "./recheck";
import { IN_PRINT_REFUND_RU, isPrintLine, printStatusOf, REFUND_ONLY_RU } from "./print";
import { secondBookDebt, withheldOf, type BuyerFamily } from "./second-refund";
import { FAMILY_DELETED, HELD_REFUND, isPaidStatus, NET_REFUND, netPaidKzt, OPEN_STATUSES, orderNumberLabel, refundOnly, type EntitlementRow, type EntitlementSource, type LegacyOrder, type OrderRow, type OrderStatus, type PaymentsStore, type PrintStage, type StatusPatch } from "./store";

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
      | "provider_disabled"
      | "not_print"
      | "bad_stage"
      | "bad_amount"
      | "price_changed"
      // П1 (#2161): печать через партнёров — макет не подтверждён или устарел, приём закрыт, в страну ещё не печатаем, «уточняем цену»
      | "print_file"
      | "print_closed"
      | "print_soon"
      | "print_review",
    message: string,
    /** Л8e (#1177): ключ словаря api.pay.* — ручки семьи отвечают на языке интерфейса (paymentText); message — по-русски (журнал, админка) */
    readonly i18n?: { key: Key; vars?: Vars },
    /** П2 (#1762): price_changed — было, стало и почему: экран покажет новую цену и спросит согласия */
    readonly price?: PriceChange,
  ) {
    super(message);
  }

  /** Ошибка с текстом из словаря: message — русская строка ключа (как было), ручка семьи переведёт по ключу. */
  static of(code: PaymentError["code"], key: Key, vars?: Vars): PaymentError {
    return new PaymentError(code, translate("ru", key, vars), vars ? { key, vars } : { key });
  }

  /** П2 (#1762): цена к моменту оплаты другая — деньги не списываем, пока семья не согласится с новой. */
  static priceChanged(price: PriceChange): PaymentError {
    const vars = { was: formatKzt(price.wasKzt), now: formatKzt(price.nowKzt) };
    return new PaymentError("price_changed", translate("ru", "api.pay.priceChanged", vars), { key: "api.pay.priceChanged", vars }, price);
  }
}

export interface PaymentsDeps {
  store: PaymentsStore;
  /** Провайдеры по имени; default — кем платить новые заказы */
  providers: Readonly<Record<string, PaymentProvider>>;
  /** Провайдер новых заказов; А5-1: может решаться на каждый заказ (выбор суперадминки, staff_v1). */
  defaultProvider: string | (() => Promise<string>);
  /** Прайс на момент (база или зеркало миграции) */
  priceBook(at: Date): Promise<PriceBook>;
  now?: () => Date;
  /**
   * S3d: заказ оплачен (один раз — при переходе в paid): событие order_paid, письмо-чек. Ошибка не ломает оплату.
   * «Двойная оплата» сюда не приходит.
   */
  onPaid?(order: OrderRow): Promise<void>;
  /** S3d: тревога в бот — только № заказа, сумма и коды (без id семьи и имён). */
  alert?(key: "payments_duplicate" | "payments_held_refund" | "payments_family_deleted", text: string): Promise<void>;
  /**
   * Х1 (#1526): правила возврата аудиокниги. blocked — диктор уже начал (семья подтвердила «Книгу вслух»): возврата нет
   * (наша ошибка — промокод через поддержку); stopped — возврат прошёл: незаконченная сборка останавливается. Ошибка stopped
   * возврат не ломает.
   */
  audiobookRefund?: { blocked(order: OrderRow): Promise<boolean>; stopped(order: OrderRow): Promise<void> };
  /**
   * П2 (#1604): заказ вернули ПОЛНОСТЬЮ (права сняты) — нами или уведомлением банка. Сервер: версия книги могла смениться
   * (возврат доплаты) — главы всех рассказчиков на пересборку. Ошибка не ломает возврат. Частичный возврат прав не снимает — сюда не приходит.
   */
  onRefunded?(order: OrderRow): Promise<void>;
  /** Р6а (флаг rod_discount): скидка и зачёт Рода — сколько положено, занять, потратить, вернуть. Нет — цены как раньше. */
  rod?: RodHook;
  /** А2 (centers_v1): печать семье центра −15 %. Нет — цены как раньше */
  centerPrint?(familyId: string): Promise<CenterPrintOffer | null>;
  /**
   * П1 (#2161, флаг print_partners_v1): цена печати из расчёта, а не из прайса. meta — что запомнит строка заказа (страна, тираж, файл, номер
   * расчёта). Нельзя продать — PaymentError print_*. Нет — печать по прайсу, как раньше.
   */
  print?(i: { familyId: string; sku: string; meta?: Record<string, string>; gift: boolean }): Promise<{ meta: Record<string, string>; offer: PrintOffer }>;
  /** П1: обычная скидка (не код) опустила прибыль ниже минимальной — задача команде */
  printLow?(sku: string): Promise<void>;
  /** П1: перед возвратом денег отменить заказ печати. refused — уже печатают */
  printCancel?(order: OrderRow, o: { reason: string; by: string }): Promise<"done" | "none" | "refused">;
  /** П2 (#1762, флаг price_recheck): сверять цену перед оплатой. Нет — заказ оплачивается по цене, с которой создан, как раньше */
  priceRecheck?: boolean;
  /**
   * П2 (#1055, флаг refund_second_book): все семьи покупателя этой книги, она сама — тоже. По ним видно, что вторая куплена со скидкой,
   * и первую возвращаем за её вычетом. Нет — возврат полный, как раньше.
   */
  buyerFamilies?(familyId: string): Promise<readonly string[]>;
  /** Ц9 (centers_v1, CENTERS.md §8.5): сколько книг семьи уже «оплачены» для «второй книги» — подарок центра до первой главы нет. Нет — все */
  countBooks?(familyId: string, owned: readonly OwnedBook[]): Promise<number>;
}

/** П2 (#1055): что вернём по этому заказу сейчас; second — номер заказа второй книги, чью скидку вычитаем. */
export interface RefundPlan {
  returnKzt: number;
  withheldKzt: number;
  second: number | null;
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
  /** Л1f (флаг promo_v1): промокод, уже проверенный promo.check (срок, почта, аккаунт); бронь — у вызывающего */
  promo?: PromoOffer | null;
  /** Р6а: сумма, которую семья видит на экране. Вышла другая — заказ не создаём: «обновите страницу», с price_recheck — price_changed */
  expectKzt?: number;
  /** Ц9: основной язык аудиокниги, купленной центром (у её права нет заказа) — первый язык книги */
  audiobookMain?: string | null;
}

/** Л1f: заказ на 0 ₸ по промокоду — без провайдера (провайдер и режим заказа promo). */
export const PROMO_PROVIDER = "promo";

/** П2 (#1762): заказ стоит уже не столько. quote — сегодняшний расчёт: новые строки для экрана. */
export interface Recheck extends PriceChange {
  quote: Quote;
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
  /** сколько заказов не получилось сверить: провайдер не ответил или права не записались */
  errors: number;
  /** #1896: из них — деньги есть, а права не записались: задание помечает заход упавшим, команда получает тревогу */
  grantErrors: number;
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

/** Время строки базы или ISO → мс (форматы времени у базы и у JS разные — строки сравнивать нельзя). */
const ms = (t: string | Date | null | undefined) => (t ? new Date(t).getTime() : 0);

/** Ключ товара для open_key: только [a-z0-9_.:+-] (как check миграции). */
const keyPart = (s: string) => s.toLowerCase().replace(/[^a-z0-9_.-]+/g, "_").slice(0, 80);

/**
 * S3d (#1013): товар позиции — то, на что у семьи может быть только один открытый заказ. Книга — по ключу книги
 * (рассказчик, пусто — основная: цифра, доплата и печать одной книги — один товар), язык — по коду, остальное — по SKU.
 */
export function productKey(it: { sku: string; meta?: Record<string, string> }): string {
  if (isBookLineSku(it.sku)) return `book:${it.meta?.storyteller ? keyPart(it.meta.storyteller) : "main"}`;
  if (it.sku === "extra.lang") return `extra.lang.${keyPart(it.meta?.lang ?? "x")}`;
  // А4: дорожка A на языке и переозвучка — товар на язык (основной язык — один товар extra.audiobook)
  if (isAudiobookSku(it.sku) && it.sku !== AUDIOBOOK_SKU) return `${keyPart(it.sku)}.${keyPart(it.meta?.lang ?? "x")}`;
  return keyPart(it.sku);
}

/** open_key заказа: книга корзины (если есть) или все товары по алфавиту. */
export function openKeyOf(items: readonly { sku: string; meta?: Record<string, string> }[]): string {
  const keys = [...new Set(items.map(productKey))].sort();
  return (keys.find((k) => k.startsWith("book:")) ?? keys.join("+")).slice(0, 120);
}

/** Т7а (#1041): ключ замка оплаты — семья + товар заказа (тот же, что open_key). */
export const payLockKey = (o: Pick<OrderRow, "family_id" | "items">) => `pay:${o.family_id}:${openKeyOf(o.items)}`;

const lineSig = (l: Pick<QuoteLine, "sku" | "meta" | "totalKzt">) => `${l.sku}|${JSON.stringify(Object.entries(l.meta ?? {}).sort())}|${l.totalKzt}`;
/** Та же корзина по той же цене — повторное открытие возвращает тот же заказ. */
const sameCart = (o: OrderRow, q: Quote) => o.amount_kzt === q.amountKzt && o.items.map(lineSig).sort().join() === q.lines.map(lineSig).sort().join();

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

/**
 * В1c: версия книги по правам семьи — самая полная из действующих прав версии (book.short / book.standard / book.full).
 * Нет таких прав (семья без версии: book.digital.*, печать, demo_orders) или все сняты возвратом — null.
 * Версия — на книгу (семью): все рассказчики книги пользуются ею (решение Данила 19.12, #1537).
 */
export function editionOfRights(rows: readonly EntitlementRow[], at: Date): Edition | null {
  const best = rows
    .filter((e) => isActive(e, at) && editionOfSku(e.sku) !== null)
    .reduce<string | null>((a, e) => (a === null || digitalRank(e.sku) > digitalRank(a) ? e.sku : a), null);
  return best ? editionOfSku(best) : null;
}

/** П1: вторая вкладка с той же суммой в эти минуты — то же нажатие, а не ещё один тираж. */
const PRINT_TWICE_MS = 10 * 60_000;

/** 2А: заказ закрыт, и денег по нему нет — повтор покупки его не возвращает. */
const CLOSED_UNPAID: ReadonlySet<OrderStatus> = new Set(["failed", "cancelled", "expired"]);

export function createPayments(deps: PaymentsDeps) {
  const { store } = deps;
  const now = deps.now ?? (() => new Date());
  const countBooks = async (familyId: string, owned: readonly OwnedBook[]) => (deps.countBooks ? deps.countBooks(familyId, owned) : distinctBooks(owned));

  function provider(name: string): PaymentProvider {
    const p = deps.providers[name];
    if (!p) throw PaymentError.of("unknown_provider", "api.pay.unknownProvider");
    return p;
  }

  /**
   * Действующие у семьи книги с суммой, уплаченной за каждую позиция: права на книгу (сумма — из строки заказа, подарок — 0),
   * без них — старый путь demo_orders (сумма старого заказа, не больше текущей цены тарифа: в ней могли быть допы).
   * Возвращённая книга (право снято) сюда не входит — ни в зачёт, ни в «вторую книгу» (#1015 п. 1).
   */
  async function ownedBooks(familyId: string, ents: readonly EntitlementRow[], legacy: readonly LegacyOrder[], priceBook: PriceBook): Promise<OwnedBook[]> {
    const at = now();
    const books = ents.filter((e) => isBookSku(e.sku));
    if (books.length > 0) {
      const active = books.filter((e) => isActive(e, at));
      const orders = new Map((await store.ordersOf(familyId)).map((o) => [o.id, o]));
      return active.map((e) => {
        const order = e.order_id ? orders.get(e.order_id) : undefined;
        // В1c: право версии «до» апгрейда выдано строкой upgrade.<от>.<до> — уплаченное за неё и есть доплата
        const line = order?.items.find((l) => grantSkuOf(l) === e.sku);
        // Т12 (#1126): возвращено частично — зачёт и сумма «уплачено» по остатку (пропорционально доле заказа, которая осталась)
        const gross = line?.totalKzt ?? 0;
        const paid = order && order.refunded_kzt > 0 && order.amount_kzt > 0 ? Math.floor((gross * netPaidKzt(order)) / order.amount_kzt) : gross;
        // Т7а (#1015 п. 2): перенесённый demo_orders (payments-backfill, price_version legacy) зачитывается так же, как до
        // переноса: не больше текущей цены тарифа (в сумме старого заказа могли быть допы) — зачёт не меняется от backfill.
        const capped = order?.price_version === "legacy" ? Math.min(paid, priceBook.amounts[e.sku] ?? paid) : paid;
        return { sku: e.sku, paidKzt: capped, book: line?.meta?.storyteller ?? null, ...(e.source === "org" ? { fromCenter: true as const } : {}) };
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

  /** Р6а: что положено от Рода. Сбой — без скидки: оплату он не останавливает. strict (П2) — сбой наверх: «скидки нет» и «не узнали» разное. */
  async function rodOf(i: Pick<CartInput, "familyId" | "items">, strict = false): Promise<{ rod: { pct: number } | null; rodCredit: { kzt: number } | null }> {
    const none = { rod: null, rodCredit: null };
    if (!deps.rod) return none;
    try {
      const o = await deps.rod.offer(i.familyId, openKeyOf(i.items));
      return { rod: o.rod, rodCredit: o.credit };
    } catch (e) {
      if (strict) throw e;
      console.warn("[payments] скидка Рода:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
      return none;
    }
  }

  /** А2: скидка на печать семье центра; без печати в корзине в базу не ходим. Сбой — как у rodOf. */
  async function centerPrintFor(i: Pick<CartInput, "familyId" | "items">, strict = false): Promise<{ centerPrint?: CenterPrintOffer }> {
    if (!deps.centerPrint || !i.items.some((it) => isPrintSku(it.sku))) return {};
    try {
      const centerPrint = await deps.centerPrint(i.familyId);
      return centerPrint ? { centerPrint } : {};
    } catch (e) {
      if (strict) throw e;
      console.warn("[payments] скидка центра на печать:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
      return {};
    }
  }

  /**
   * П1 (#2161): печать в корзине — цена тиража, и строка запоминает, что именно продали. Продано по расчёту, а расчёта больше нет (флаг
   * выключили) — печать закрыта: прежний прайс такой строке не цена.
   */
  async function printFor(i: Pick<CartInput, "familyId" | "items" | "orgRef" | "promo">): Promise<{ items: CartInput["items"]; print?: PrintOffer }> {
    const lines = i.items.filter((it) => isPrintSku(it.sku));
    if (lines.length === 0 || i.orgRef) return { items: i.items };
    if (!deps.print) {
      if (lines.some((l) => l.meta?.copies)) throw PaymentError.of("print_closed", "pf.closed");
      return { items: i.items };
    }
    if (lines.length > 1) throw PaymentError.of("not_sellable", "api.pay.notSellable");
    const one = lines[0]!;
    const a = await deps.print({ familyId: i.familyId, sku: one.sku, ...(one.meta ? { meta: one.meta } : {}), gift: i.promo?.allowFreePrint === true });
    // чего в ответе нет, того и нет: устаревший файл прежнего расчёта в строке не остаётся
    const { country: _c, zone: _z, copies: _n, file: _f, quote: _q, ...rest } = one.meta ?? {};
    return { items: i.items.map((it) => (it === one ? { ...it, meta: { ...rest, ...a.meta } } : it)), print: a.offer };
  }

  /** П1: скидка съела минимальную прибыль — не продаём. Из-за кода — семья заплатит без него; из-за своей скидки — «уточняем», команде задача. */
  async function printFits(q: Quote, i: Pick<CartInput, "items" | "promo" | "community">): Promise<void> {
    if (!q.printLow) return;
    if (!i.promo && !i.community) await deps.printLow?.(i.items.find((it) => isPrintSku(it.sku))!.sku).catch(() => undefined);
    throw PaymentError.of("print_review", "pf.review");
  }

  /**
   * П1: этот тираж уже оплачен — повтор того же нажатия (ключ) или вторая вкладка с той же суммой на экране. Без этого второе нажатие стало бы
   * «ещё одним тиражом»: печатать одну книгу повторно можно.
   */
  async function printPaidAlready(i: CartInput): Promise<OrderRow | null> {
    const it = deps.print ? i.items.find((x) => isPrintSku(x.sku) && x.meta?.file) : undefined;
    if (!it) return null;
    const since = now().getTime() - PRINT_TWICE_MS;
    const same = (o: OrderRow) => o.amount_kzt === i.expectKzt && o.items.some((l) => l.sku === it.sku && (["file", "copies", "country", "zone"] as const).every((k) => l.meta?.[k] === it.meta![k]));
    return (await store.ordersOf(i.familyId)).find((o) => isPaidStatus(o.status) && (o.idempotency_key === i.idempotencyKey || (ms(o.paid_at) > since && same(o)))) ?? null;
  }

  /**
   * Р6а: заказ с ценой Рода оплачивать можно, только пока место или зачёт за ним. Перехватили (две оплаты в один миг) — заказ закрываем:
   * экран обновится и покажет нынешнюю цену. Заказ без скидки Рода проходит как раньше.
   */
  async function holdRod(r: CreateOrderResult, i: CartInput): Promise<CreateOrderResult> {
    if (!deps.rod || !OPEN_STATUSES.includes(r.order.status) || (await deps.rod.take(r.order))) return r;
    await store.setStatus(r.order.id, OPEN_STATUSES, { status: "cancelled" });
    if (deps.priceRecheck) {
      const { input, q } = await priced(i);
      if (q.amountKzt !== r.order.amount_kzt) throw changed(input, q, r.order.amount_kzt);
    }
    throw PaymentError.of("not_sellable", "api.pay.busy");
  }

  const changed = (input: QuoteInput, q: Quote, wasKzt: number) => PaymentError.priceChanged({ wasKzt, nowKzt: q.amountKzt, why: whyChanged(input, wasKzt) });

  /** Расчёт корзины сейчас: входы (для причины изменения) и итог. */
  async function priced(i: Omit<CartInput, "idempotencyKey">, strict = false): Promise<{ input: QuoteInput; q: Quote }> {
    const at = now();
    const [book, ents, legacy] = await Promise.all([deps.priceBook(at), store.entitlementsOf(i.familyId), store.legacyOrders(i.familyId)]);
    const owned = await ownedBooks(i.familyId, ents, legacy, book);
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    const input = { ...(await printFor(i)), book, paidBooks: (await countBooks(i.familyId, owned)) + (i.payerBooks ?? 0), owned, community: i.community ?? null, org, promo: i.promo ?? null, ...(await rodOf(i, strict)), ...(await centerPrintFor(i, strict)) };
    const q = quote(input);
    await printFits(q, i);
    return { input, q };
  }

  /** Расчёт без записи — для экрана (тот же код, что у заказа). */
  async function preview(i: Omit<CartInput, "idempotencyKey">): Promise<Quote> {
    return (await priced(i)).q;
  }

  /**
   * П2 (#1762, флаг price_recheck): заказ создан, но ещё не оплачен — столько ли он стоит сейчас. null — цена та же, заказ уже закрыт
   * или оплачен, в нём промокод (скидка за ним забронирована), эта книга уже куплена (лишнюю оплату вернёт settlePaid) или флаг выключен.
   * payerBooks — книги плательщика в других его семьях, как у createOrder. Не посчиталось — исключение: решает вызывающий.
   */
  async function recheck(order: OrderRow, o: { payerBooks?: number } = {}): Promise<Recheck | null> {
    if (!deps.priceRecheck || isPaidStatus(order.status) || order.status === "refunded" || order.status === "cancelled") return null;
    const cart = order.mode === "promo" ? null : cartOfLines(order.items);
    // П1: с кодом цену не пересматриваем, но закрытую печать и устаревший макет не продаём и с ним
    if (!cart && order.mode !== "promo") await printFor({ familyId: order.family_id, items: order.items, orgRef: order.org_ref });
    if (!cart) return null;
    const { input, q } = await priced({ familyId: order.family_id, ...cart, payerBooks: o.payerBooks ?? 0, orgRef: order.org_ref }, true).catch((e: unknown) => {
      if (e instanceof PricingError && e.code === "bad_upgrade") throw PaymentError.of("not_sellable", "api.pay.upgradeStale");
      throw e;
    });
    if (q.amountKzt === order.amount_kzt || q.lines.some((l) => l.rule === "owned")) return null;
    return { wasKzt: order.amount_kzt, nowKzt: q.amountKzt, why: whyChanged(input, order.amount_kzt), quote: q };
  }

  /**
   * П2 (#1762): семья согласилась с новой ценой — прежний заказ закрыт, оформлен новый на ту же корзину ровно за expectKzt
   * (цена успела измениться ещё раз — price_changed). Дальше — обычный createPayment.
   */
  async function reissue(order: OrderRow, o: { payerBooks?: number; expectKzt: number }): Promise<CreateOrderResult> {
    const cart = cartOfLines(order.items);
    if (!cart) throw PaymentError.of("not_sellable", "api.pay.busy");
    return createOrder({ familyId: order.family_id, ...cart, payerBooks: o.payerBooks ?? 0, orgRef: order.org_ref, expectKzt: o.expectKzt, idempotencyKey: `re:${order.id}:${o.expectKzt}` });
  }

  async function createOrder(i: CartInput): Promise<CreateOrderResult> {
    if (i.items.length === 0) throw PaymentError.of("empty", "api.pay.empty");
    const at = now();
    const book = await deps.priceBook(at);
    const paidPrint = await printPaidAlready(i);
    if (paidPrint) return { order: paidPrint, created: false };
    for (const it of i.items) {
      if (!findSku(it.sku)) throw PaymentError.of("unknown_sku", "api.pay.noVariant");
      if (deps.print && isPrintSku(it.sku) && !i.orgRef) continue; // П1: открыта ли печать, решает её расчёт — он же скажет, почему нет
      if (!sellable(book, it.sku, at)) throw PaymentError.of("not_sellable", "api.pay.notSellable");
    }
    // Тот же ключ — тот же заказ (двойной тап, повтор запроса), без пересчёта.
    const [ents, legacy] = await Promise.all([store.entitlementsOf(i.familyId), store.legacyOrders(i.familyId)]);
    const owned = await ownedBooks(i.familyId, ents, legacy, book);
    // Неповторяемое: эта книга у семьи уже есть в том же или более полном виде — возвращаем покупку, второй заказ не создаём.
    // (Повышение тарифа и печать после цифры — не повтор: это доплата и зачёт, они считаются в quote.)
    // В1c: апгрейд версии — только с той версии, что у книги сейчас (иначе «версия уже сменилась»); уже та или полнее — «есть»
    for (const it of i.items) {
      if (isUpgradeSku(it.sku) && upgradeRelation(owned, it.sku, it.meta?.storyteller ?? null).kind === "stale") {
        throw PaymentError.of("not_sellable", owned.length > 0 ? "api.pay.upgradeStale" : "api.pay.upgradeNoBook");
      }
    }
    const rels = i.items.map((it) =>
      // П1: напечатать готовый макет ещё раз — новый тираж, а не повтор покупки
      deps.print && isPrintSku(it.sku) && it.meta?.file ? null : isBookSku(it.sku) ? bookRelation(owned, it.sku, it.meta?.storyteller ?? null) : isUpgradeSku(it.sku) ? upgradeRelation(owned, it.sku, it.meta?.storyteller ?? null) : null,
    );
    const dup = rels.flatMap((r) => (r?.kind === "owned" ? [r.sku] : []));
    if (dup.length > 0) {
      if (dup.length < i.items.length) throw PaymentError.of("already_owned", "api.pay.alreadyOwned");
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
      if (!lang || !/^[a-z]{2}$/.test(lang)) throw PaymentError.of("not_sellable", "api.pay.noBookLang");
      const ent = ents.find((e) => e.sku === `extra.lang.${lang}` && isActive(e, at) && e.order_id);
      const order = ent?.order_id ? await store.getOrder(ent.order_id) : null;
      if (order) return { order, created: false };
    }
    // Ц9: сказку или язык уже оплатил центр — заказа у такого права нет, но второй раз не продаём
    const fromCenter = (sku: string) => ents.some((e) => e.sku === sku && e.source === "org" && isActive(e, at));
    if (i.items.some((it) => (it.sku === "extra.lang" ? fromCenter(`extra.lang.${it.meta?.lang}`) : it.sku === "extra.tale2" && fromCenter(it.sku)))) throw PaymentError.of("already_owned", "api.pay.alreadyOwned");
    // А4 (флаг audiobook_v1): аудиокнига — основной язык и язык дорожки A второй раз не продаём (прежний заказ); следующий
    // язык — только после основного (или в той же корзине); переозвучка — только после первичной озвучки на этом языке.
    if (i.items.some((it) => isAudiobookSku(it.sku))) {
      // Ц9: аудиокнигу купил центр с баланса — заказа у права нет, основной язык называет вызывающий ("" — не назвал: основа всё равно куплена)
      const rights = audiobookRightsOf(ents, await store.ordersOf(i.familyId), at, fromCenter(AUDIOBOOK_SKU) ? (i.audiobookMain ?? "") : null);
      const baseInCart = i.items.some((it) => it.sku === AUDIOBOOK_SKU);
      for (const it of i.items.filter((x) => isAudiobookSku(x.sku))) {
        const b = audiobookBlock(rights, it, baseInCart);
        if (!b) continue;
        if (b.kind === "bad_lang") throw PaymentError.of("not_sellable", "api.pay.noBookLang");
        if (b.kind === "first") throw PaymentError.of("not_sellable", "api.pay.audiobookFirst");
        if (b.kind === "redo_first") throw PaymentError.of("not_sellable", "api.pay.audiobookRedoFirst");
        if (i.items.length > 1) throw PaymentError.of("already_owned", "api.pay.audiobookOwned");
        const order = b.orderId ? await store.getOrder(b.orderId) : null;
        if (order) return { order, created: false };
        throw PaymentError.of("already_owned", "api.pay.audiobookOwned");
      }
    }
    const org = i.orgRef ? { ref: i.orgRef, prices: await store.orgPrices(i.orgRef, at.toISOString()) } : null;
    const input = { ...(await printFor(i)), book, paidBooks: (await countBooks(i.familyId, owned)) + (i.payerBooks ?? 0), owned, community: i.community ?? null, org, promo: i.promo ?? null, ...(await rodOf(i)), ...(await centerPrintFor(i)) };
    const q = quote(input);
    await printFits(q, i);
    if (i.expectKzt !== undefined && i.expectKzt !== q.amountKzt) throw deps.priceRecheck ? changed(input, q, i.expectKzt) : PaymentError.of("not_sellable", "api.pay.busy");
    // Л1f: промокод (Р6а: или зачёт Рода) закрыл всю сумму — заказ на 0 ₸ без провайдера (режим promo); оплачивается сразу (createPayment)
    const free = q.amountKzt === 0 && (Boolean(q.promo?.applied) || q.lines.some((l) => l.rodCreditKzt));
    const p = free ? { name: PROMO_PROVIDER, mode: "promo" as const } : provider(typeof deps.defaultProvider === "string" ? deps.defaultProvider : await deps.defaultProvider());
    // S3d (#1013): один открытый заказ на (семья, товар). Две вкладки, два устройства, двойной клик на границе минуты —
    // та же корзина → тот же заказ. Другая корзина на тот же товар (другой тариф, гонка повышений) → прежний открытый заказ
    // закрываем (cancelled) и считаем заново: если его всё же оплатят, settlePaid увидит «двойную оплату» и вернёт деньги.
    const openKey = openKeyOf(i.items);
    let idemKey = i.idempotencyKey;
    for (let attempt = 0; attempt < 5; attempt++) {
      const open = await store.openOrder(i.familyId, openKey);
      if (open) {
        if (open.idempotency_key === i.idempotencyKey || sameCart(open, q)) return holdRod({ order: open, created: false }, i);
        await store.setStatus(open.id, OPEN_STATUSES, { status: "cancelled" });
      }
      const r = await store.insertOrder({
        family_id: i.familyId,
        mode: p.mode,
        items: q.lines,
        amount_kzt: q.amountKzt,
        discount_kzt: q.discountKzt,
        price_version: q.version,
        discount_rule: q.rule,
        provider: p.name,
        idempotency_key: idemKey,
        open_key: openKey,
        // время заказа — по часам сервиса, как paid_at: «перекрыт ли заказ» сравнивает их (часы базы могут расходиться)
        created_at: at.toISOString(),
        ...(i.orgRef ? { org_ref: i.orgRef } : {}),
      });
      // 2А (#1978): тот же ключ, а заказ уже закрыт отказом банка — семья пробует снова: новый заказ, а не «оплата не прошла» ещё минуту
      if (!r.created && r.order.idempotency_key === idemKey && CLOSED_UNPAID.has(r.order.status)) {
        idemKey = `${i.idempotencyKey}:r${attempt + 1}`.slice(-120);
        continue;
      }
      // вставили, тот же ключ идемпотентности, или параллельный вызов успел с той же корзиной — готово;
      // параллельный вызов успел с ДРУГОЙ корзиной — ещё круг (его заказ закроется, последняя корзина побеждает)
      if (r.created || r.order.idempotency_key === idemKey || sameCart(r.order, q) || r.order.open_key !== openKey) return holdRod(r, i);
    }
    throw PaymentError.of("not_sellable", "api.pay.busy");
  }

  /**
   * S3d (#1013): этот (ещё не оплаченный) заказ уже перекрыт: другой заказ семьи на тот же товар оплачен ПОСЛЕ того, как
   * создан этот, — значит, цена этого заказа не знала о той оплате (брошенный платёж, вторая вкладка, гонка повышений).
   * Законная доплата за тариф и печать после цифры создаются после оплаты прежнего — их это не задевает.
   */
  async function supersededBy(order: OrderRow, s: PaymentsStore = store): Promise<OrderRow | null> {
    const keys = new Set(order.items.map(productKey));
    const others = await s.ordersOf(order.family_id);
    return (
      others.find(
        (o) =>
          o.id !== order.id &&
          isPaidStatus(o.status) &&
          o.refund_request_reason !== "duplicate" &&
          ms(o.paid_at ?? o.updated_at) > ms(order.created_at) &&
          o.items.some((l) => keys.has(productKey(l))),
      ) ?? null
    );
  }

  /**
   * Т7а (#1041): повторная проверка ПОСЛЕ оплаты — два уведомления по разным заказам одного товара в одну долю секунды
   * оба прошли supersededBy (каждый ещё не видел оплату другого). Соперник — оплаченный (не «duplicate») заказ того же товара,
   * чья оплата пришла после создания этого, а оплата этого — после создания соперника (окна пересеклись). Лишний —
   * оплаченный позже (при равенстве — с бо́льшим №): одно правило у обоих обработчиков, поэтому решение одно. Законная
   * доплата и печать создаются после оплаты прежнего заказа — окна не пересекаются.
   */
  async function raceLoser(row: OrderRow): Promise<{ loser: OrderRow; winner: OrderRow } | null> {
    const keys = new Set(row.items.map(productKey));
    const paidMs = (o: OrderRow) => ms(o.paid_at ?? o.updated_at);
    const rivals = (await store.ordersOf(row.family_id)).filter(
      (o) =>
        o.id !== row.id &&
        isPaidStatus(o.status) &&
        o.refund_request_reason !== "duplicate" &&
        o.items.some((l) => keys.has(productKey(l))) &&
        paidMs(o) > ms(row.created_at) &&
        paidMs(row) > ms(o.created_at),
    );
    if (rivals.length === 0) return null;
    const all = [row, ...rivals].sort((a, b) => paidMs(a) - paidMs(b) || a.number - b.number);
    const winner = all[0]!;
    // текущий заказ проиграл — он и лишний; выиграл — лишний первый из проигравших (остальных разберут их обработчики)
    const loser = winner.id === row.id ? all[1]! : row;
    return { loser, winner };
  }

  /**
   * Возврат у провайдера + отметка у нас (общий шаг для оператора и «двойной оплаты»). Т12 (#1126): сумма amountKzt (≤ остатка);
   * строка refunds создаётся ДО вызова провайдера (сумма «зарезервирована», id строки — ключ повтора у банка), после ответа —
   * settleRefund: пересчёт заказа (refunded_kzt, partially_refunded | refunded, права снимаются только при полном возврате).
   * Провайдер упал — строка остаётся requested: тот же вызов (сумма и причина) доведёт её тем же ключом, а не вторым возвратом.
   */
  async function providerRefund(order: OrderRow, reason: string, amountKzt: number = netPaidKzt(order), by = "operator:-", code = reason): Promise<OrderRow> {
    const p = provider(order.provider);
    const { refund: row } = await store.openRefund({ order_id: order.id, amount_kzt: amountKzt, reason_code: code, requested_by: by });
    const r = await p.refund({ providerRef: order.provider_ref ?? order.id, amountKzt, reason, idempotencyKey: row.id });
    await store.recordEvent({ provider: p.name, event_id: r.providerRefundId, order_id: order.id, kind: "refunded", amount_kzt: amountKzt, body_hash: sha256(r.providerRefundId) });
    if (r.status === "requested") return (await store.getOrder(order.id)) ?? order; // настоящий провайдер пришлёт уведомление «refunded»
    const done = await store.settleRefund(row.id, r.providerRefundId, now().toISOString(), reason);
    const cur = done ?? (await store.getOrder(order.id)) ?? order;
    await afterRefund(cur);
    return cur;
  }

  /** Книги семьи, которые идут в счёт «второй», — по тому же правилу, что и цена: подарок центра без первой главы не в счёт (Ц9). */
  async function countedBooks(familyId: string, owned: OwnedBook[]): Promise<OwnedBook[]> {
    return (await countBooks(familyId, owned)) < distinctBooks(owned) ? owned.filter((b) => !b.fromCenter) : owned;
  }

  /** П2 (#1055): книги и заказы покупателя; without — как будто этот заказ уже возвращён. */
  async function buyerNow(familyId: string, without?: OrderRow): Promise<{ families: BuyerFamily[]; held: { order: OrderRow; kzt: number }[] }> {
    const ids = [...new Set([familyId, ...(await deps.buyerFamilies!(familyId))])];
    const book = await deps.priceBook(now());
    const families = await Promise.all(
      ids.map(async (id) => {
        const [ents, legacy, orders] = await Promise.all([store.entitlementsOf(id), store.legacyOrders(id), store.ordersOf(id)]);
        const rest = without ? ents.map((e) => (e.order_id === without.id ? { ...e, revoked_at: e.revoked_at ?? now().toISOString() } : e)) : ents;
        return { owned: await countedBooks(id, await ownedBooks(id, rest, legacy, book)), orders: orders.filter((o) => o.id !== without?.id) };
      }),
    );
    const closed = families.flatMap((f) => f.orders).filter((o) => o.status === "refunded" && o.refunded_kzt < o.amount_kzt);
    const held = await Promise.all(closed.map(async (order) => ({ order, kzt: withheldOf(order, await store.refundsOf(order.id)) })));
    return { families, held: held.filter((h) => h.kzt > 0) };
  }

  /**
   * П2 (#1055, решение Данила 11.12): сколько вернём, если вернуть остаток заказа по просьбе семьи: первую книгу — за вычетом скидки
   * второй. Флаг выключен, в заказе нет книги, вторая куплена без скидки — весь остаток.
   */
  async function refundPlan(order: OrderRow): Promise<RefundPlan> {
    const left = netPaidKzt(order);
    if (!deps.buyerFamilies || !isPaidStatus(order.status) || !order.items.some((l) => isBookLineSku(l.sku))) return { returnKzt: left, withheldKzt: 0, second: null };
    const [before, { families, held }] = await Promise.all([ownedBooksOf(order.family_id).then((o) => countedBooks(order.family_id, o)), buyerNow(order.family_id, order)]);
    // книга остаётся (вернули доплату за тариф) — «первую» не возвращают, вычитать нечего
    if (distinctBooks(families[0]!.owned) >= distinctBooks(before)) return { returnKzt: left, withheldKzt: 0, second: null };
    const need = secondBookDebt(families);
    const withheldKzt = Math.min(left, Math.max(0, need.kzt - held.reduce((s, h) => s + h.kzt, 0)));
    return { returnKzt: left - withheldKzt, withheldKzt, second: withheldKzt > 0 ? need.number : null };
  }

  /** П2 (#1055): вернули и вторую книгу — раньше удержанное больше не за что держать, возвращаем. Не вышло — тревога оператору. */
  async function returnHeld(row: OrderRow): Promise<void> {
    if (!deps.buyerFamilies) return;
    let at: OrderRow = row;
    try {
      const { families, held } = await buyerNow(row.family_id);
      let extra = held.reduce((s, h) => s + h.kzt, 0) - secondBookDebt(families).kzt;
      for (const h of held) {
        const kzt = Math.min(extra, h.kzt);
        if (kzt <= 0) break;
        at = h.order;
        const p = provider(at.provider);
        const { refund: r } = await store.openRefund({ order_id: at.id, amount_kzt: kzt, reason_code: HELD_REFUND, requested_by: "system:second-book" });
        const res = await p.refund({ providerRef: at.provider_ref ?? at.id, amountKzt: kzt, reason: HELD_REFUND, idempotencyKey: r.id });
        await store.recordEvent({ provider: p.name, event_id: res.providerRefundId, order_id: at.id, kind: "refunded", amount_kzt: kzt, body_hash: sha256(res.providerRefundId) });
        if (res.status === "done") await store.settleRefund(r.id, res.providerRefundId, now().toISOString(), HELD_REFUND);
        extra -= kzt;
      }
    } catch (e) {
      console.error(`[payments] удержанное за вторую книгу, заказ № ${at.number}:`, e instanceof Error ? e.message.slice(0, 80) : "ошибка");
      await deps.alert?.("payments_held_refund", `💳 После возврата не вышло проверить удержанную скидку «вторая книга» (заказ № ${at.number}): если у семьи не осталось книг — верните разницу вручную`).catch(() => undefined);
    }
  }

  /** П2 (#1604): полный возврат прошёл (права сняты) — onRefunded; сбой не ломает возврат. */
  async function afterRefund(row: OrderRow | null): Promise<void> {
    // Р6а: вернули хоть часть денег за книгу — неизрасходованный зачёт сгорает; вернули покупку с зачётом — он снова ваш
    if (row) await deps.rod?.refunded(row).catch((e: unknown) => console.error("[payments] зачёт Рода после возврата:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
    if (row?.status === "refunded") await returnHeld(row);
    if (row?.status !== "refunded" || !deps.onRefunded) return;
    await deps.onRefunded(row).catch((e: unknown) => console.error("[payments] после возврата:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
  }

  /** «Двойная оплата»: заказ уже помечен duplicate (без прав) — возврат у провайдера и тревога. */
  async function refundDuplicate(row: OrderRow, by: OrderRow): Promise<void> {
    let done: OrderRow | null = null;
    try {
      done = await providerRefund(row, "duplicate");
    } catch (e) {
      console.warn(`[payments] двойная оплата № ${row.number}: возврат не прошёл — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка провайдера"}`);
    }
    const how = done?.status === "refunded" ? "деньги возвращены автоматически" : "вернуть вручную (заявка в «Заявках из кабинета»)";
    await deps
      .alert?.("payments_duplicate", `💳 Двойная оплата: заказ № ${row.number} (${row.amount_kzt} ₸, ${row.mode}) перекрыт оплатой № ${by.number} — ${how}`)
      .catch(() => undefined);
  }

  /**
   * Оплата пришла (уведомление, сверка, бесплатный заказ): заказ → paid + права. Повтор доводит оборванный шаг (права).
   * S3d: заказ уже перекрыт другой оплатой того же товара — «двойная оплата»: paid без прав, заявка на возврат «duplicate»,
   * возврат у провайдера, тревога. Переход в paid (один раз) → onPaid: событие order_paid и письмо-чек.
   * #2035: семью удалили, пока заказ ждал оплаты, — права записать некому: paid без прав, заявка на возврат «family_deleted» и
   * тревога; возвращает оператор по № заказа. Повтор уведомления по уже оплаченному заказу удалённой семьи ничего не меняет.
   * Т7а (#1041): «проверка перекрытия → оплачено» — под замком «семья + товар» (Kysely: advisory xact lock), а после оплаты —
   * повторная проверка гонки (raceLoser) для пути без транзакций (supabase-js): лишний заказ становится «двойной оплатой».
   */
  async function settlePaid(order: OrderRow, from: readonly OrderStatus[], patch: StatusPatch): Promise<void> {
    const t = now().toISOString();
    const decide = async (s: PaymentsStore): Promise<{ row: OrderRow | null; by: OrderRow | null; gone?: boolean }> => {
      if (order.status !== "paid" && order.status !== "refunded" && order.status !== "partially_refunded") {
        const by = await supersededBy(order, s);
        if (by) return { by, row: await s.markPaid(order.id, from, { ...patch, refund_requested_at: t, refund_request_reason: "duplicate" }, []) };
      }
      if (!(await s.familyExists(order.family_id))) {
        return { by: null, gone: true, row: await s.markPaid(order.id, from, { ...patch, refund_requested_at: t, refund_request_reason: FAMILY_DELETED }, []) };
      }
      return { by: null, row: await s.markPaid(order.id, from, patch, grantsOf(order)) };
    };
    const { row, by, gone } = store.serialize ? await store.serialize(payLockKey(order), decide) : await decide(store);
    if (by) {
      if (row) await refundDuplicate(row, by);
      return;
    }
    if (gone) {
      if (row) await deps.alert?.("payments_family_deleted", `💳 Оплата пришла, когда семья уже удалена: заказ № ${row.number} (${row.amount_kzt} ₸, ${row.mode}) — вернуть деньги вручную (заявка в «Заявках из кабинета»)`).catch(() => undefined);
      return;
    }
    if (row?.status !== "paid") return;
    const race = await raceLoser(row);
    if (race) {
      const dup = await store.markDuplicate(race.loser.id, t);
      if (dup) await refundDuplicate(dup, race.winner);
      if (race.loser.id === row.id) return;
    }
    // Р6а: до чека — сбой почты не должен оставить зачёт непотраченным
    await deps.rod?.paid(row).catch((e: unknown) => console.warn(`[payments] Род после оплаты № ${row.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`));
    try {
      await deps.onPaid?.(row);
    } catch (e) {
      console.warn(`[payments] после оплаты № ${row.number}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    }
  }

  /** Права по позициям заказа; язык книги — право на конкретный язык: extra.lang → extra.lang.kk (meta.lang строки). */
  function grantsOf(order: OrderRow, source: EntitlementSource = "order") {
    return order.items.map((l) => ({
      family_id: order.family_id,
      // язык → extra.lang.<код>; В1c: апгрейд версии → право на версию «до»
      sku: grantSkuOf(l),
      source,
      order_id: order.id,
    }));
  }

  /** Платёж по заказу: created → pending. Бесплатный заказ (0 ₸ — подарок, 100 % скидка) оплачен сразу. */
  async function createPayment(order: OrderRow, urls: { returnUrl: string; failUrl: string; resultUrl: string }): Promise<PaymentStart & { confirmation: { rawBody: string; signature: string } | null }> {
    if (isPaidStatus(order.status)) return { order, redirectUrl: null, confirmation: null };
    if (order.status !== "created" && order.status !== "pending") throw PaymentError.of("not_paid", "api.pay.closed");
    if (order.amount_kzt === 0) {
      await settlePaid(order, ["created", "pending"], { status: "paid", paid_at: now().toISOString() });
      return { order: (await store.getOrder(order.id)) ?? order, redirectUrl: null, confirmation: null };
    }
    const p = provider(order.provider);
    const res = await p.create({
      orderId: order.id,
      number: order.number,
      amountKzt: order.amount_kzt,
      description: `Книга семьи, заказ № ${orderNumberLabel(order)}`,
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
      if (order.status === "refunded" || order.status === "partially_refunded") return { ok: true, duplicate: !fresh, status: order.status };
      await settlePaid(order, ["created", "pending", "failed", "expired", "cancelled"], { status: "paid", paid_at: t, provider_ref: ev.providerRef });
    } else if (ev.kind === "failed") {
      await store.setStatus(order.id, ["created", "pending"], { status: "failed" });
    } else if (isPaidStatus(order.status) || (order.status === "refunded" && ev.amountKzt !== null && ev.amountKzt <= withheldOf(order, await store.refundsOf(order.id)))) {
      // П2 (#1055): по закрытому «за вычетом» заказу банк подтверждает возврат удержанного; запоздалый повтор первого возврата больше удержанного — мимо
      await applyRefundNotice(order, ev.eventId, ev.amountKzt, `provider:${p.name}`, t);
    }
    const cur = await store.getOrder(order.id);
    return { ok: true, duplicate: !fresh, status: cur?.status ?? order.status };
  }

  /**
   * Т12 (#1126): уведомление банка «возврат». Сумма не меньше остатка (или не указана) — возврат полный: права сняты. Меньше
   * остатка — ЧАСТИЧНЫЙ: права НЕ снимаются, заказ → partially_refunded. Уведомление закрывает открытый возврат на ту же сумму
   * (возврат, начатый нами у асинхронного провайдера) либо добавляет возврат, сделанный в кабинете банка. Повтор того же
   * уведомления (id события уже записан в refunds.provider_refund_id) ничего не добавляет. Провайдер, который шлёт уведомления
   * и о возвратах, начатых через API, обязан присылать id возврата = providerRefundId, иначе возврат сосчитается дважды.
   */
  async function applyRefundNotice(order: OrderRow, eventId: string, amountKzt: number | null, by: string, at: string): Promise<void> {
    const left = netPaidKzt(order);
    const amt = amountKzt !== null && amountKzt > 0 && amountKzt < left ? amountKzt : left;
    const known = await store.refundsOf(order.id);
    if (known.some((r) => r.provider_refund_id === eventId && r.status === "done")) return;
    const open = known.find((r) => r.status === "requested" && r.amount_kzt === amt);
    const row = open ?? (await store.openRefund({ order_id: order.id, amount_kzt: amt, reason_code: "provider", requested_by: by })).refund;
    const done = await store.settleRefund(row.id, eventId, at, "refund");
    await afterRefund(done ?? (await store.getOrder(order.id)));
  }

  /** П2 (#1055): книги покупателя не прочитались — не возвращаем наугад: лишние деньги назад не попросишь. */
  function notCounted(order: OrderRow, e: unknown): never {
    console.error(`[payments] возврат заказа № ${order.number} — счёт книг:`, e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    throw PaymentError.of("not_refundable", "api.pay.refundNotCounted");
  }

  async function getStatus(orderId: string): Promise<OrderRow | null> {
    return store.getOrder(orderId);
  }

  /**
   * Возврат одним платежом на остаток; Т12 (#1126): amountKzt — часть (меньше остатка) или ровно остаток. by — «actor_kind:actor_id».
   * П2 (#1055): остаток целиком по просьбе семьи — за вычетом скидки второй книги (refundPlan); брак, двойная оплата и часть — как есть.
   */
  async function refund(orderId: string, reason: string, amountKzt?: number, by?: string): Promise<OrderRow> {
    const order = await store.getOrder(orderId);
    if (!order) throw PaymentError.of("unknown_order", "api.pay.orderNotFound");
    if (order.status === "refunded") {
      if (amountKzt === undefined) return order;
      throw PaymentError.of("not_refundable", "api.pay.refundedAll");
    }
    if (!isPaidStatus(order.status)) throw PaymentError.of("not_refundable", "api.pay.refundOnlyPaid");
    // Л1f: возврат — только реально оплаченное; заказ по промокоду на 0 ₸ денег не брал (код после возврата не восстанавливается)
    if (order.mode === "promo" || order.amount_kzt === 0) throw PaymentError.of("not_refundable", "api.pay.refundPromo");
    const left = netPaidKzt(order);
    let want = amountKzt ?? left;
    const full = want === left;
    if (!Number.isInteger(want) || want <= 0) throw PaymentError.of("bad_amount", "api.pay.refundAmount");
    if (want > left) throw PaymentError.of("bad_amount", "api.pay.refundTooMuch", { left });
    const plan = full && reason === "family_request" ? await refundPlan(order).catch((e: unknown) => notCounted(order, e)) : null;
    const code = plan && plan.withheldKzt > 0 ? NET_REFUND : reason;
    if (plan) want = plan.returnKzt;
    if (want === 0) throw PaymentError.of("not_refundable", "api.pay.refundNothing");
    const min = provider(order.provider).supports.minPartialRefundKzt ?? 1;
    if (want < left && want < min) throw PaymentError.of("bad_amount", "api.pay.refundMin", { min });
    // возвраты, ещё не доведённые до конца (requested моложе 30 минут), держат свою сумму: два оператора не вернут больше остатка
    const fresh = (r: { created_at: string }) => ms(r.created_at) > now().getTime() - 30 * 60_000;
    const held = (await store.refundsOf(order.id)).filter((r) => r.status === "requested" && fresh(r) && !(r.amount_kzt === want && r.reason_code === code));
    const heldKzt = held.reduce((a, r) => a + r.amount_kzt, 0);
    if (want > left - heldKzt) throw PaymentError.of("bad_amount", "api.pay.refundHeld", { held: heldKzt });
    // S3a: уплаченное за эту книгу зачтено в более позднем оплаченном заказе (доплата за тариф, печать после цифры) —
    // вернуть сначала его: иначе деньги за цифру вернутся, а зачёт в печати / доплате останется (книга дешевле прайса).
    const blocker = await creditedBy(order);
    if (blocker) {
      throw PaymentError.of("not_refundable", "api.pay.refundBlocked", { number: blocker.number });
    }
    // S3d (#1015, Р13): печать — только до типографии. После отметки «передано в типографию» вернуть можно лишь по браку.
    const ps = printStatusOf(order);
    if ((ps === "sent_to_print" || ps === "shipped") && reason !== "defect") throw new PaymentError("not_refundable", IN_PRINT_REFUND_RU);
    const audio = deps.audiobookRefund && order.items.some((l) => l.sku.startsWith("extra.audiobook"));
    if (audio && (await deps.audiobookRefund!.blocked(order))) throw PaymentError.of("not_refundable", "api.pay.refundAudiobook");
    // П1: деньги за печать целиком — сначала заказ печати «Отменён», чтобы типография не взялась за возвращённую книгу
    if (full && (await deps.printCancel?.(order, { reason, by: by ?? "operator:-" })) === "refused" && reason !== "defect") throw new PaymentError("not_refundable", IN_PRINT_REFUND_RU);
    const done = await providerRefund(order, reason, want, by, code);
    if (audio && full) await deps.audiobookRefund!.stopped(order).catch((e: unknown) => console.error("[payments] аудиокнига после возврата:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
    return done;
  }

  /**
   * S3d (#1015): отметка оператора по печати оплаченного заказа: «передано в типографию» (только из «оплачено»), затем
   * «отправлено» (только из «в типографии»). Повтор той же отметки — без изменений.
   */
  async function setPrintStage(orderId: string, to: PrintStage): Promise<OrderRow> {
    const order = await store.getOrder(orderId);
    if (!order) throw PaymentError.of("unknown_order", "api.pay.orderNotFound");
    if (!order.items.some(isPrintLine)) throw PaymentError.of("not_print", "api.pay.notPrint");
    if (!isPaidStatus(order.status)) throw PaymentError.of("not_paid", "api.pay.printNotPaid");
    if (order.print_stage === to) return order;
    // #2052: старая вкладка «Печати» — отметка закрыла бы обычный возврат денег
    if (!order.print_stage && refundOnly(order)) throw new PaymentError("not_print", REFUND_ONLY_RU);
    const from: (PrintStage | null)[] = to === "sent_to_print" ? [null] : ["sent_to_print"];
    const row = await store.setPrintStage(order.id, from, to, now().toISOString());
    if (row) return row;
    throw PaymentError.of("bad_stage", to === "shipped" ? "api.pay.stageShipped" : "api.pay.stageAlready");
  }

  /**
   * Оплаченный заказ той же семьи, в котором зачтена книга из `order` (строка с creditKzt — upgrade / print_credit — по той
   * же книге: ключ meta.storyteller, пусто — основная), созданный позже. null — такого нет, заказ можно вернуть.
   */
  async function creditedBy(order: OrderRow): Promise<OrderRow | null> {
    const books = new Set(order.items.filter((l) => isBookLineSku(l.sku)).map((l) => l.meta?.storyteller ?? ""));
    if (books.size === 0) return null;
    const later = (await store.ordersOf(order.family_id)).filter(
      (o) => o.id !== order.id && isPaidStatus(o.status) && o.created_at >= order.created_at,
    );
    return (
      later.find((o) => o.items.some((l) => isBookLineSku(l.sku) && (l.creditKzt ?? 0) > 0 && books.has(l.meta?.storyteller ?? ""))) ?? null
    );
  }

  async function rightState(familyId: string, right: Right): Promise<RightState> {
    return stateOf(await store.entitlementsOf(familyId), right, now());
  }

  /** Последний оплаченный заказ книги семьи (без возвращённых). */
  async function paidBookOrder(familyId: string): Promise<OrderRow | null> {
    return (await store.ordersOf(familyId)).find((o) => isPaidStatus(o.status) && o.items.some((l) => isBookLineSku(l.sku))) ?? null;
  }

  /** В1c: версия основной книги семьи по действующим правам (самая полная); книги без версии или не оплачена — null. */
  async function editionOf(familyId: string): Promise<Edition | null> {
    return editionOfRights(await store.entitlementsOf(familyId), now());
  }

  /**
   * Сверка зависших заказов (docs/v3/PAYMENTS.md §3.2 п. 6; задание payments.reconcile):
   *   • created / pending дольше pendingAfterMin → provider.status: paid → оплачен + права, failed → failed;
   *     провайдер не знает или «ещё pending» — ждём;
   *   • всё ещё created / pending дольше expireAfterMin → expired (оплата позже всё равно проведётся: expired → paid);
   *   • paid без единой строки права → права дописываются (идемпотентно); ошибка одного заказа не останавливает остальные (#1896).
   * Сумма «оплачено» у провайдера по status() не приходит — сверка по сумме идёт только по уведомлению (handleWebhook).
   */
  async function reconcile(o: ReconcileOptions = {}): Promise<ReconcileResult> {
    const t = now();
    const ago = (min: number) => new Date(t.getTime() - min * 60_000).toISOString();
    const limit = o.limit ?? 50;
    const expireAfter = o.expireAfterMin ?? 24 * 60;
    const r: ReconcileResult = { checked: 0, paid: 0, failed: 0, expired: 0, regranted: 0, errors: 0, grantErrors: 0, stillPending: 0 };

    for (const order of await store.staleOrders(["created", "pending"], ago(o.pendingAfterMin ?? 15), limit)) {
      r.checked++;
      let settled = false;
      if (order.provider_ref) {
        try {
          const st = await provider(order.provider).status(order.provider_ref);
          if (st === "paid") {
            await settlePaid(order, ["created", "pending"], { status: "paid", paid_at: t.toISOString() });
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
      try {
        await store.grant(grantsOf(order));
        r.regranted++;
      } catch (e) {
        r.errors++;
        r.grantErrors++;
        console.error(`[payments] сверка заказа № ${order.number}: права не записались — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
      }
    }
    return r;
  }

  return { preview, recheck, reissue, reconcile, createOrder, createPayment, handleWebhook, getStatus, refund, refundPlan, setPrintStage, rightState, paidBookOrder, grantsOf, ownedBooksOf, editionOf };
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
    refunded_kzt: 0,
    open_key: null,
    print_stage: null,
    print_stage_at: null,
    refund_requested_at: null,
    refund_request_reason: null,
  };
}

/** Тариф заказа книги для экрана: «digital-2». */
export function planOfOrderRow(o: Pick<OrderRow, "items">): string | undefined {
  const book = o.items.find((l) => isBookLineSku(l.sku));
  return book ? planOfSku(book.sku) : undefined;
}
