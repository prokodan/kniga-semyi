// Л1f (флаг promo_v1): правила скидки промокода без node:crypto — их читает и расчёт цены в браузере (pricing.ts →
// CheckoutForm). Хэши, генерация кодов и проверка годности — ./core.ts (только сервер и тесты).

export type DiscountKind = "pct" | "kzt" | "free";
/** Вид и размер скидки кампании. */
export type DiscountOf = { discount_kind: DiscountKind; discount_value: number };

/** Товары, на которые настраивается код: группа (префикс SKU) → подпись в админке. */
export const PROMO_GROUPS = [
  { id: "book.digital", title: "Тарифы (цифровая книга)" },
  { id: "book.print", title: "Печать" },
  { id: "extra.lang", title: "Язык книги" },
  { id: "extra.tale2", title: "Сказка" },
  // А4: «Аудиокнига» покрывает и языки, и переозвучку (префикс); «Переозвучка» — для кода поддержки 100 % при нашей ошибке
  { id: "extra.audiobook", title: "Аудиокнига" },
  { id: "extra.audiobook.redo", title: "Переозвучка аудиокниги" },
] as const;

/** Один ответ на любой неподходящий код: не раскрываем, есть ли код, истёк ли он и почему не подошёл. */
export const NOT_VALID_RU = "Код не подошёл";
export const TOO_MANY_RU = "Слишком много попыток — попробуйте, пожалуйста, через 10 минут";
export const KEPT_BETTER_RU = "У вас уже скидка больше — оставили её";

/** Скидка кода для расчёта цены (pricing.ts): только то, что нужно формуле. */
export interface PromoOffer {
  /** id кода — для правила строки и брони */
  codeId: string;
  campaignId: string;
  kind: DiscountKind;
  /** % (pct) или ₸ (kzt); free — 0 */
  value: number;
  /** На что действует (группы / SKU); пусто — на всё. У подарка — один SKU подарка. */
  skus: readonly string[];
  /** 100 % на печать разрешены (галочка админки) */
  allowFreePrint: boolean;
}

/**
 * В1c (флаг book_editions): версия книги (book.short…) и апгрейд версии (upgrade.<от>.<до>) — те же «тарифы цифровой книги»:
 * код на группу «book.digital» или на тариф «book.digital.standard» действует и на «book.standard», и на апгрейд до «Стандарта».
 */
function promoAliases(sku: string): string[] {
  const up = /^upgrade\.([a-z]+)\.([a-z]+)$/.exec(sku);
  const edition = up ? up[2] : /^book\.(short|standard|full)$/.exec(sku)?.[1];
  return edition ? [sku, `book.${edition}`, `book.digital.${edition}`] : [sku];
}

/** Код действует на SKU: пусто — на всё; иначе SKU (или его псевдоним — версия книги) равен элементу или начинается с «элемент.». */
export function promoCovers(skus: readonly string[], sku: string): boolean {
  if (skus.length === 0) return true;
  return promoAliases(sku).some((a) => skus.some((s) => a === s || a.startsWith(`${s}.`)));
}

const isPrintSku = (sku: string) => sku.startsWith("book.print.");

/** Сколько даёт код на позицию (цена после зачёта): процент, сумма (не больше цены) или 100 %. 100 % на печать — только с галочкой. */
export function promoDiscountOn(offer: PromoOffer, sku: string, priceKzt: number): number {
  if (priceKzt <= 0 || !promoCovers(offer.skus, sku)) return 0;
  if (offer.kind === "free" || (offer.kind === "pct" && offer.value >= 100)) {
    if (isPrintSku(sku) && !offer.allowFreePrint) return 0;
    return priceKzt;
  }
  if (offer.kind === "pct") return Math.min(priceKzt, Math.round((priceKzt * offer.value) / 100));
  return Math.min(priceKzt, Math.max(0, Math.floor(offer.value)));
}

/** Скидка «100 %» (подарок, free, 100 %) — только аккаунту с подтверждённой почтой. */
export const isFullOffer = (c: DiscountOf) => c.discount_kind === "free" || (c.discount_kind === "pct" && c.discount_value >= 100);

/** Подпись скидки: «−20 %», «−5 000 ₸», «100 %». */
export function discountLabel(c: DiscountOf): string {
  if (isFullOffer(c)) return "100 %";
  if (c.discount_kind === "pct") return `−${c.discount_value} %`;
  return `−${c.discount_value.toLocaleString("ru-RU")} ₸`;
}

/** Правило строки заказа (orders.discount_rule, ^[a-z][a-z0-9_:]{1,39}$): «promo:» + 8 знаков id кода без дефисов. */
export const promoRule = (codeId: string) => `promo:${codeId.replace(/-/g, "").slice(0, 8).toLowerCase()}`;
export const isPromoRule = (rule: string | null | undefined) => Boolean(rule?.startsWith("promo:"));

