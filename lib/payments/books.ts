// Т3 (флаг payments_v2): что у семьи уже куплено по книге и как новая покупка книги соотносится с купленным.
// Чистый модуль без окружения и базы: его читают и расчёт цены (pricing.ts), и сервис (service.ts), и экран оплаты.
//
// Решения Данила 10.12:
//   • тариф цифры той же книги выше купленного («Короткая» → «Стандарт») — доплата РАЗНИЦЫ цен, это не «вторая книга»;
//   • печать после купленной цифры той же книги — цена печати МИНУС уже уплаченное за цифру (зачёт), не «вторая книга»;
//   • «вторая книга −20 %» — только НОВАЯ книга: другой рассказчик или другая семья того же плательщика.
//
// «Та же книга» — совпадает ключ книги: id рассказчика из meta.storyteller строки заказа; нет ключа — «основная книга
// семьи» (так покупает экран оплаты сегодня). Без базы и аккаунтов ничего больше про «ту же книгу» знать нельзя.
import { EDITION_SKU, editionOfSku, editionRank, findSku, isBookSku, parseUpgrade, PLAN_EDITION, upgradeSku } from "./catalog";

/** Уже действующая у семьи книга (одна позиция права на книгу). */
export interface OwnedBook {
  sku: string;
  /** Сколько уплачено именно за эту позицию (после скидок и зачётов) — основа зачёта при печати; подарок — 0 */
  paidKzt: number;
  /** Ключ книги: id рассказчика; null — основная книга семьи */
  book: string | null;
  /** Ц9 (centers_v1): книгу подарил центр (право source = org) — «первой оплаченной» она считается не сразу (lib/centers/second-book.ts) */
  fromCenter?: true;
}

export type BookRelation =
  /** Такой книги у семьи ещё нет — обычная покупка (первая или «вторая книга») */
  | { kind: "new" }
  /** Эта книга уже есть в том же или более полном виде — второй раз не продаём */
  | { kind: "owned"; sku: string }
  /** Тариф цифры выше купленного: доплата разницы цен */
  | { kind: "upgrade"; from: string }
  /** Печать при купленной цифре: зачёт уплаченного за цифру */
  | { kind: "print_after_digital"; from: string; creditKzt: number };

/** Ступени цифровых тарифов: больше — полнее. Печать — отдельная ветка (включает цифровую версию). */
const DIGITAL_RANK: Readonly<Record<string, number>> = {
  "book.digital.short": 1,
  "book.digital.standard": 2,
  "book.digital.full": 3,
  // В1c: версии книги — те же ступени (Короткая < Стандарт < Полная)
  "book.short": 1,
  "book.standard": 2,
  "book.full": 3,
};

export const isPrintSku = (sku: string): boolean => sku.startsWith("book.print.");
export const isDigitalSku = (sku: string): boolean => sku.startsWith("book.digital.") || editionOfSku(sku) !== null;

/** Ступень цифрового тарифа; неизвестный цифровой SKU — 0 (ниже любого известного). */
export function digitalRank(sku: string): number {
  return DIGITAL_RANK[sku] ?? 0;
}

/**
 * Как покупка книги `sku` (книга `key`) соотносится с тем, что уже куплено.
 * Печать включает цифровую версию, поэтому при купленной печати любая книга той же книги — «уже есть»
 * (ещё один экземпляр — отдельный товар `extra.copy`, он «скоро»).
 */
export function bookRelation(owned: readonly OwnedBook[], sku: string, key: string | null = null): BookRelation {
  if (!isBookSku(sku) || !findSku(sku)) return { kind: "new" };
  // Х3 (#1537, решение Данила 19.12): версия книги — на книгу (семью), все рассказчики пользуются ею. Версия другого
  // рассказчика той же семьи — та же книга (апгрейд или «уже есть»), а не «вторая книга −20 %».
  const familyWide = editionOfSku(sku) !== null;
  const mine = owned.filter((b) => isBookSku(b.sku) && (b.book === key || (familyWide && editionOfSku(b.sku) !== null)));
  if (mine.length === 0) return { kind: "new" };

  const print = mine.find((b) => isPrintSku(b.sku));
  if (print) return { kind: "owned", sku: print.sku };

  const best = mine.reduce((a, b) => (digitalRank(b.sku) > digitalRank(a.sku) ? b : a));
  if (isPrintSku(sku)) {
    // Зачёт — всё, что семья уже заплатила за цифру этой книги (в том числе доплатами за повышение тарифа).
    return { kind: "print_after_digital", from: best.sku, creditKzt: mine.reduce((s, b) => s + b.paidKzt, 0) };
  }
  return digitalRank(sku) <= digitalRank(best.sku) ? { kind: "owned", sku: best.sku } : { kind: "upgrade", from: best.sku };
}

/** Сколько разных книг у семьи (ключ книги — рассказчик): основа правила «вторая книга». */
export function distinctBooks(owned: readonly OwnedBook[]): number {
  return new Set(owned.filter((b) => isBookSku(b.sku)).map((b) => b.book ?? "")).size;
}

/**
 * В1c: апгрейд «upgrade.<от>.<до>» книги `key` к тому, что уже куплено.
 *   upgrade — у книги сейчас версия «от» (ниже «до»): доплата разницы цен каталога;
 *   owned   — у книги уже версия «до» или выше (или печать): повторно не продаём, понижения нет;
 *   stale   — версия книги не «от» (уже сменилась в другой вкладке) или у книги нет версии / книга не куплена.
 */
export type UpgradeRelation = { kind: "upgrade"; from: string } | { kind: "owned"; sku: string } | { kind: "stale" };

export function upgradeRelation(owned: readonly OwnedBook[], sku: string, key: string | null = null): UpgradeRelation {
  const up = parseUpgrade(sku);
  if (!up) return { kind: "stale" };
  const rel = bookRelation(owned, EDITION_SKU[up.to], key);
  if (rel.kind === "owned") return rel;
  if (rel.kind === "upgrade" && rel.from === EDITION_SKU[up.from]) return { kind: "upgrade", from: rel.from };
  return { kind: "stale" };
}

/**
 * В1c: текущая версия книги по купленному (самая полная действующая); книги без версии — null. Х3 (#1537): версия — на
 * книгу (семью), ключ рассказчика не делит её — как content/editions.ts editionOf у интервью и сборщика.
 */
export function editionOfOwned(owned: readonly OwnedBook[]): ReturnType<typeof editionOfSku> {
  const mine = owned.filter((b) => editionOfSku(b.sku) !== null);
  if (mine.length === 0) return null;
  return editionOfSku(mine.reduce((a, b) => (digitalRank(b.sku) > digitalRank(a.sku) ? b : a)).sku);
}

/**
 * В1c: книга семьи в режиме версий — ещё ничего не куплено или уже куплена версия. Куплена книга без версии (book.digital.*,
 * печать без версии, demo_orders) — семья «без версии»: тарифы и доплата как сейчас, байт в байт.
 */
export function usesEditions(owned: readonly OwnedBook[], key: string | null = null): boolean {
  const mine = owned.filter((b) => b.book === key && isBookSku(b.sku));
  return mine.length === 0 || mine.some((b) => editionOfSku(b.sku) !== null);
}

/**
 * В1c: SKU позиции для тарифа экрана «digital-N» в режиме версий: версии ещё нет — book.<версия>; версия ниже — апгрейд
 * upgrade.<сейчас>.<до>; та же или полнее — book.<версия> (заказ вернёт уже оплаченное: повторно не продаём, понижения нет).
 * Не цифровой тариф (печать) — null: SKU тарифа как есть.
 */
export function editionItemFor(planId: string, owned: readonly OwnedBook[]): string | null {
  const to = PLAN_EDITION[planId];
  if (!to) return null;
  const cur = editionOfOwned(owned);
  if (cur && editionRank(cur) < editionRank(to)) return upgradeSku(cur, to);
  return EDITION_SKU[to];
}
