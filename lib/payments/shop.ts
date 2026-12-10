// Ф2 (флаг payments_v2): экран «Тариф и покупки» с книги — что у книги уже есть и что можно докупить, одним списком:
// тариф и повышение тарифа, печать с зачётом уплаченного за цифру, языки книги, «Сказка» (закрыта — сколько осталось).
// Цены — из каталога (PriceBook) и того же quote(), что считает сервер; здесь только подписи и состояния строк.
// Чистый модуль без сервера: его читают страница /checkout/<токен>/plan и тесты.
import type { OwnedBook } from "./books";
import { bookRelation, isDigitalSku, isPrintSku } from "./books";
import { skuOfPlan, type PriceBook } from "./catalog";
import type { AddLangOffer } from "./langs";
import { formatKzt, type Plan } from "./plans";
import { quote } from "./pricing";

export type ShopState = "owned" | "buy" | "closed";

export interface ShopRow {
  id: string;
  title: string;
  note: string | null;
  state: ShopState;
  /** Подпись кнопки — тёплым языком, с ценой */
  cta: string | null;
  /** Куда ведёт кнопка (оплата — /checkout/<токен>?plan=…); null — действие на месте (покупка сказки) или кнопки нет */
  href: string | null;
  /** К оплате после зачёта и скидок */
  priceKzt: number | null;
  /** Зачтено уже уплаченное (повышение тарифа, печать после цифры) */
  creditKzt: number;
}

export interface TariffInput {
  token: string;
  plans: readonly Plan[];
  book: PriceBook;
  owned: readonly OwnedBook[];
  /** Сколько разных книг плательщика уже оплачено — для «вторая книга −20 %» (как на экране оплаты) */
  paidBooks: number;
}

const checkoutHref = (token: string, planId: string) => `/checkout/${encodeURIComponent(token)}?plan=${encodeURIComponent(planId)}`;

/** Цена строки тем же расчётом, что экран оплаты и сервер (зачёт, «вторая книга»). */
function priced(i: TariffInput, sku: string): { total: number; credit: number; rule: string | null } {
  const q = quote({ items: [{ sku }], book: i.book, paidBooks: i.paidBooks, owned: i.owned });
  const line = q.lines[0]!;
  return { total: line.totalKzt, credit: line.creditKzt ?? 0, rule: line.rule };
}

/** Цифровая книга: ваш тариф, повышение с доплатой или выбор тарифа. Печать уже есть — цифровая версия входит в неё. */
export function digitalRows(i: TariffInput): ShopRow[] {
  const digital = i.plans.filter((p) => p.product === "digital");
  const print = i.owned.find((b) => isPrintSku(b.sku) && b.book === null);
  if (print) {
    return [{ id: "digital", title: "Цифровая книга", note: "Входит в печатную книгу — PDF и QR с голосом у вас уже есть", state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }];
  }
  return digital.flatMap((p): ShopRow[] => {
    const sku = skuOfPlan(p.id);
    if (!sku) return [];
    const rel = bookRelation(i.owned, sku);
    if (rel.kind === "owned") {
      // ниже купленного тарифа не предлагаем; купленный — «ваш тариф»
      return rel.sku === sku ? [{ id: p.id, title: `«${p.title}»`, note: "Ваш тариф", state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }] : [];
    }
    const { total, credit, rule } = priced(i, sku);
    if (rel.kind === "upgrade") {
      return [
        {
          id: p.id,
          title: `«${p.title}»`,
          note: `${p.note}. Уже оплаченное засчитаем — доплатите только разницу`,
          state: "buy",
          cta: `Перейти на тариф «${p.title}» · доплата ${formatKzt(total)}`,
          href: checkoutHref(i.token, p.id),
          priceKzt: total,
          creditKzt: credit,
        },
      ];
    }
    const second = rule === "second_book" ? " · со скидкой на вторую книгу" : "";
    return [{ id: p.id, title: `«${p.title}»`, note: p.note, state: "buy", cta: `Выбрать «${p.title}» · ${formatKzt(total)}${second}`, href: checkoutHref(i.token, p.id), priceKzt: total, creditKzt: credit }];
  });
}

/** Печатная книга: заказ с зачётом уплаченного за цифру; уже заказана — «заказана». */
export function printRows(i: TariffInput): ShopRow[] {
  return i.plans
    .filter((p) => p.product === "print")
    .flatMap((p): ShopRow[] => {
      const sku = skuOfPlan(p.id);
      if (!sku) return [];
      const rel = bookRelation(i.owned, sku);
      if (rel.kind === "owned") {
        return isPrintSku(rel.sku) && rel.sku === sku ? [{ id: p.id, title: `«${p.title}»`, note: "Печатная книга заказана", state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 }] : [];
      }
      const { total, credit } = priced(i, sku);
      const note = credit > 0 ? `${p.note}. Зачтём ${formatKzt(credit)}, уже оплаченные за цифровую книгу` : p.note;
      return [{ id: p.id, title: `«${p.title}»`, note, state: "buy", cta: `Заказать печать «${p.title}» · ${formatKzt(total)}`, href: checkoutHref(i.token, p.id), priceKzt: total, creditKzt: credit }];
    });
}

/** Есть ли у книги цифровая или печатная книга — для подписи «Ваша книга». */
export function hasBook(owned: readonly OwnedBook[]): boolean {
  return owned.some((b) => b.book === null && (isDigitalSku(b.sku) || isPrintSku(b.sku)));
}

export interface LangsInput {
  token: string;
  /** Языки книги сейчас (RU первым) — названия для «в книге» */
  current: readonly string[];
  /** Докупить можно (после первой главы язык не меняют — только добавляют) */
  locked: boolean;
  offers: readonly AddLangOffer[];
}

/** Языки: что уже в книге и что можно добавить. До первой главы язык меняют на странице книги бесплатно. */
export function langRows(i: LangsInput): ShopRow[] {
  const have: ShopRow = { id: "langs-current", title: i.current.join(", "), note: "Языки вашей книги", state: "owned", cta: null, href: null, priceKzt: null, creditKzt: 0 };
  if (!i.locked) {
    return [have, { id: "langs-change", title: "Сменить язык книги", note: "До первой главы язык книги меняется бесплатно — на странице книги", state: "buy", cta: "Выбрать языки книги", href: `/f/${encodeURIComponent(i.token)}#book-langs`, priceKzt: null, creditKzt: 0 }];
  }
  return [
    have,
    ...i.offers.map(
      (o): ShopRow => ({
        id: `lang-${o.lang}`,
        title: o.label,
        note: "Все главы переведём — и готовые, и будущие",
        state: "buy",
        cta: `${o.label} · ${formatKzt(o.priceKzt)}`,
        href: `/checkout/${encodeURIComponent(i.token)}/lang?add=${o.lang}`,
        priceKzt: o.priceKzt,
        creditKzt: 0,
      }),
    ),
  ];
}

/** «после 1 истории», «после 12 историй», «после 21 истории» */
function storiesGen(n: number): string {
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? "истории" : "историй"}`;
}

/** «2 раздела», «5 разделов» — для подписи порога */
function sectionsGen(n: number): string {
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? "раздела" : "разделов"}`;
}

export interface TaleInput {
  token: string;
  priceKzt: number;
  /** Сказка оформлена (куплена или подарена) */
  open: boolean;
  threshold: { stories: number; needStories: number; sections: number; needSections: number; open: boolean } | null;
}

/** «Сказка»: оформлена — открыть; порог пройден — оформить; закрыта — «откроется после N историй, осталось K». */
export function taleRow(i: TaleInput): ShopRow {
  const base = { id: "tale2", title: "Сказка", creditKzt: 0 };
  if (i.open) return { ...base, note: "Сказка оформлена", state: "owned", cta: "Открыть сказку", href: `/extras/${encodeURIComponent(i.token)}/tale2`, priceKzt: null };
  const t = i.threshold;
  if (t && !t.open) {
    const left = Math.max(0, t.needStories - t.stories);
    const note =
      left > 0
        ? `Откроется после ${storiesGen(t.needStories)}, осталось ${left}`
        : `Откроется, когда истории будут из ${sectionsGen(t.needSections)} книги (сейчас — из ${t.sections})`;
    return { ...base, note, state: "closed", cta: null, href: null, priceKzt: i.priceKzt };
  }
  return { ...base, note: "Детям от 4–5 лет: свои герои-зверята, а в сюжете угадывается путь рассказчика", state: "buy", cta: `Оформить сказку · ${formatKzt(i.priceKzt)}`, href: null, priceKzt: i.priceKzt };
}
