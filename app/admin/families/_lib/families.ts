// #201: наша админка «Семьи» (/admin/families) — все семьи (family и kiosk): источник, главы готово / всего,
// статус книги, цена книги (тариф + допы из demo_orders), расход ИИ.
// А1е (принцип приватности №1): вместо имени — псевдоним бота (lib/privacy), ссылок с токеном нет. Имя и ссылки — только
// демо (is_demo) и семьям, раскрытым «Показать данные семьи» (журнал access_log + тревога в бот). Токен и имя остальных
// семей из этой сборки не выходят.
// Чистая сборка из строк — без next/* и без базы, проверяется тестами. Загрузка строк — ./load.ts.
import { EXTRA_OPTIONS, formatKzt, planOfOrder, PRODUCT_TITLES } from "@/lib/payments/plans";
import { isCenterPrintRule } from "@/lib/payments/pricing";
import { BLOCKS } from "@/content/questions/blocks";
import { spineGaps, type SpineGap, type SpineState } from "@/lib/interview/spine";
import { canSeeFamily, familyTitle } from "@/lib/privacy/label";
import { pseudo } from "@/lib/privacy/pseudo";
import type { BookStatus, DemoOrder, Family, LifeBlock, Story } from "@/lib/types";
import { orderNumberLabel, type OrderRow } from "@/lib/payments/store";
import { isKioskSource } from "@/lib/centers/books";

/** А1б: access_token — ссылка для показа (serviceLinkToken), только у демо и раскрытых; иначе null. */
export type FamilyPick = Pick<Family, "id" | "name" | "source" | "is_demo" | "created_at" | "labs"> & {
  access_token: string | null;
  /** Ц1 (centers_v1): где книга — «киоск АКНЦ», «центр «…»»; null — сами (/start); поля нет — флаг выключен, решает source */
  place?: string | null;
};
export type StoryPick = Pick<Story, "id" | "family_id" | "status" | "parent_story_id"> & { question_id?: string | null; block?: LifeBlock | null };
/** #446: костяк последней сессии семьи с флагом book_assembler (sessions.state.spine) — для «пробелов» */
export type SpinePick = { family_id: string; spine: SpineState; started_at: string };
export type BookPick = { family_id: string; status: BookStatus; page_count: number | null; created_at: string };
export type OrderPick = Pick<DemoOrder, "family_id" | "product" | "amount_kzt" | "extras" | "status" | "created_at">;
/** S1а (флаг payments_v2): заказ нового пути (orders) — позиции снимком, без ПД */
export type OrderV2Pick = Pick<OrderRow, "id" | "number" | "family_id" | "mode" | "status" | "items" | "amount_kzt" | "discount_kzt" | "discount_rule" | "created_at"> & {
  /** Т12 (#1126): сколько уже возвращено (нет — 0) */
  refunded_kzt?: number;
};
/** #204: family_id есть с миграции 20261127140000; до неё (и у старых строк) — null, семья через story_id. */
export type UsagePick = { story_id: string | null; family_id?: string | null; cost_usd: number | string | null };

/** #204: семья строки ai_usage — family_id (сказка, картинки, next_question), иначе семья её истории. */
export function usageFamily(
  u: { story_id?: string | null; family_id?: string | null },
  familyOfStory: ReadonlyMap<string, string>,
): string | undefined {
  return u.family_id ?? (u.story_id ? familyOfStory.get(u.story_id) : undefined);
}

export interface AdminFamilyRows {
  families: FamilyPick[];
  stories: StoryPick[];
  books: BookPick[];
  orders: OrderPick[];
  /** S1а (флаг payments_v2): заказы orders; нет — только старый путь demo_orders */
  ordersV2?: OrderV2Pick[];
  usage: UsagePick[];
  /** #446: нет (старый вызов, флаг ни у кого не включён) — пробелы не считаем */
  spines?: SpinePick[];
}

export interface FamilyPrice {
  /** «Цифровая · Стандарт» */
  plan: string;
  /** Допы, кроме уровня тарифа: «Сказка для внуков» */
  extras: string[];
  amountKzt: number;
  /** Т12 (#1126): сколько из amountKzt уже возвращено частично (для суммы «оплачено»); нет — 0 */
  refundedKzt?: number;
  /** «оплачено (демо)» / «создан» */
  status: string;
  /**
   * S1а: заказ orders — № и можно ли вернуть (оплачен или возвращён частично); у старых demo_orders нет.
   * Т12 (#1126): remainingKzt — остаток, который ещё можно вернуть (форма «Вернуть часть»).
   */
  order?: { id: string; number: number; refundable: boolean; paid: boolean; remainingKzt: number };
  /** Р6а: за эту книгу дали зачёт Рода, и семья его уже потратила — оператор видит это рядом с суммой возврата */
  rodCredit?: { kzt: number; number: number };
}

export interface AdminFamily {
  id: string;
  shortId: string;
  /** А1е: имя — у демо и раскрытых; остальным — псевдоним «fam-…» (без соли — «семья <короткий id>»). */
  label: string;
  /** Псевдоним бота (BOT_PSEUDO_SALT) — тот же, что в тревогах; null — соли нет. */
  pseudo: string | null;
  /** А1е: можно показывать содержимое (имя, ссылки с токеном) — демо или раскрыта сейчас. */
  open: boolean;
  /** Раскрыта действием «Показать данные семьи» (не демо). */
  revealed: boolean;
  /** Книга центра: где она («киоск АКНЦ», «центр «…»»); null — семья сама (/start) */
  place: string | null;
  isDemo: boolean;
  createdAt: string;
  /** Главы: основные истории без пропущенных (skipped); готово — status = ready */
  chapters: { ready: number; total: number; failed: number };
  book: { status: BookStatus | "none"; pages: number | null };
  /** Цена книги: последний заказ книги (digital | print); null — заказа книги нет («не выбран») */
  price: FamilyPrice | null;
  /** Т1 (п. 5): отдельные покупки — «Сказка 2.0», язык книги; не цена книги, по порядку заказов */
  addons: FamilyPrice[];
  aiUsd: number;
  /** Ссылки с токеном — только open; остальным null (токен не уходит в HTML). */
  links: { family: string; book: string; names: string } | null;
  /** #223: флаги, включённые семье (families.labs), как в базе — в том числе неизвестные реестру. */
  labs: string[];
  /**
   * #446 (флаг book_assembler, docs/v2/BOOK_ASSEMBLER.md §3.4 «Пробелы»): пустые обязательные пункты костяка в начатых
   * главах — нет рассказа, пропущен, нет имени. null — семья не шла по костяку (интервью без флага).
   */
  gaps: SpineGap[] | null;
}

/** «Корни: мама — нет имени; бабушки и дедушки — пропущен» — строка пробелов для карточки семьи. */
export function gapsLabel(gaps: SpineGap[]): string {
  const title = (b: LifeBlock) => BLOCKS.find((x) => x.id === b)?.ru ?? b;
  const by = new Map<LifeBlock, string[]>();
  for (const g of gaps) by.set(g.block, [...(by.get(g.block) ?? []), `${g.title.split(":")[0]!.toLowerCase()} — ${g.reason}`]);
  return [...by].map(([b, items]) => `${title(b)}: ${items.join("; ")}`).join(" · ");
}

/** Пробелы семьи: по костяку последней сессии и рассказам; только начатые главы (и «Корни» — бесплатная глава). */
export function familyGaps(spine: SpineState | undefined, stories: readonly StoryPick[]): SpineGap[] | null {
  if (!spine) return null;
  const main = stories.filter((s) => !s.parent_story_id && s.question_id);
  const answered = main.filter((s) => s.status !== "skipped").map((s) => s.question_id!);
  const skipped = main.filter((s) => s.status === "skipped").map((s) => s.question_id!);
  const started = new Set<LifeBlock>(["roots", ...main.map((s) => s.block).filter((b): b is LifeBlock => Boolean(b))]);
  return spineGaps({ packs: spine.packs ?? ["general"], spine, answered, skipped, blocks: [...started] });
}

export const ORDER_STATUS: Record<DemoOrder["status"], string> = {
  paid_demo: "оплачено (демо)",
  created: "создан, не оплачен",
  cancelled: "отменён",
};

const EXTRA_TITLE = new Map(EXTRA_OPTIONS.map((e) => [e.id, e.title]));

/**
 * Т1 (п. 5): отдельные покупки не книга — product = "tale2" («Сказка 2.0», extras = ["tale2"]) и product = "lang"
 * (язык книги, extras = ["lang:kk"]); их строка в demo_orders одна на покупку, а ключ допа повторяет сам продукт.
 */
const ADDON_TITLES: Record<string, string> = { tale2: "Сказка 2.0", lang: "Язык книги" };
const isAddonProduct = (product: string): boolean => product in ADDON_TITLES;

/** Цена книги по заказу: тариф (product + plan:*) и остальные допы. Сумма — как записана в заказе. */
export function priceOfOrder(o: Pick<OrderPick, "product" | "extras" | "amount_kzt" | "status">): FamilyPrice {
  const product = String(o.product);
  const extras = Array.isArray(o.extras) ? o.extras : [];
  const status = ORDER_STATUS[o.status] ?? o.status;
  const amountKzt = Number(o.amount_kzt) || 0;
  if (isAddonProduct(product)) {
    // «Сказка 2.0 + tale2» читалось как дубль заказа — ключ допа, равный продукту, не выводим; язык — «lang:kk» → «kk»
    const rest = extras.filter((e) => e !== product).map((e) => (e.startsWith("lang:") ? e.slice("lang:".length) : e));
    return { plan: ADDON_TITLES[product]!, extras: rest, amountKzt, status };
  }
  const plan = planOfOrder({ product: o.product, extras });
  return {
    plan: plan?.fullTitle ?? PRODUCT_TITLES[o.product]?.title ?? o.product,
    extras: extras.filter((e) => !e.startsWith("plan:")).map((e) => EXTRA_TITLE.get(e) ?? e),
    amountKzt,
    status,
  };
}

export function priceLabel(p: FamilyPrice | null): string {
  if (!p) return "не выбран";
  return [p.plan, ...p.extras].join(" + ") + ` = ${formatKzt(p.amountKzt)}`;
}

/**
 * Последний действующий заказ КНИГИ семьи: оплаченный (демо) важнее созданного; отменённые не считаются.
 * Т1 (п. 5): покупки «Сказка 2.0» и язык книги — не заказ книги, цену книги они не подменяют (см. addonOrders).
 */
function latestOrders(orders: OrderPick[]): Map<string, OrderPick> {
  const rank = (o: OrderPick) => (o.status === "paid_demo" ? 1 : 0);
  const m = new Map<string, OrderPick>();
  for (const o of orders) {
    if (o.status === "cancelled" || isAddonProduct(String(o.product))) continue;
    const cur = m.get(o.family_id);
    if (!cur || rank(o) > rank(cur) || (rank(o) === rank(cur) && o.created_at > cur.created_at)) m.set(o.family_id, o);
  }
  return m;
}

/** Т1 (п. 5): отдельные покупки семьи (не отменённые) по времени заказа. */
function addonOrders(orders: OrderPick[]): Map<string, FamilyPrice[]> {
  const m = new Map<string, FamilyPrice[]>();
  for (const o of [...orders].sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0))) {
    if (o.status === "cancelled" || !isAddonProduct(String(o.product))) continue;
    m.set(o.family_id, [...(m.get(o.family_id) ?? []), priceOfOrder(o)]);
  }
  return m;
}

/** S1а: статусы заказа orders по-русски */
export const ORDER_V2_STATUS: Record<string, string> = {
  created: "создан, не оплачен",
  pending: "ждёт оплаты",
  paid: "оплачено",
  failed: "оплата не прошла",
  cancelled: "отменён",
  expired: "истёк",
  refunded: "возврат",
  partially_refunded: "возвращено частично",
};

const RULE_RU: Record<string, string> = { second_book: "вторая книга", upgrade: "доплата за повышение тарифа", print_credit: "скидка за цифровую книгу", rod: "книга Рода", rod_credit: "скидка родне", "community:akcc": "код АКНЦ", "org:akcc": "цена АКНЦ" };

const isBookLine = (sku: string) => sku.startsWith("book.");

/** Цена по заказу orders: книга (или первая позиция) и остальные позиции; скидка — подписью; сумма — как в заказе. */
export function priceOfOrderV2(o: OrderV2Pick): FamilyPrice {
  const items = Array.isArray(o.items) ? o.items : [];
  const main = items.find((l) => isBookLine(l.sku)) ?? items[0];
  const rest = items.filter((l) => l !== main).map((l) => l.title);
  const back = Number(o.refunded_kzt) || 0;
  const status =
    o.status === "paid" && o.mode === "demo"
      ? "оплачено (демо)"
      : o.status === "partially_refunded"
        ? `возвращено частично: ${formatKzt(back)}${o.mode === "demo" ? " (демо)" : ""}`
        : o.status === "refunded" && back > 0 && back < (Number(o.amount_kzt) || 0)
          ? `возврат ${formatKzt(back)}, удержана скидка второй книги` // П2 (#1055)
          : (ORDER_V2_STATUS[o.status] ?? o.status);
  const discount = o.discount_kzt > 0 ? ` (−${formatKzt(o.discount_kzt)}${o.discount_rule ? `, ${RULE_RU[o.discount_rule] ?? (isCenterPrintRule(o.discount_rule) ? "печать семье центра" : o.discount_rule)}` : ""})` : "";
  return {
    plan: `${main?.title ?? "заказ"}${discount}`,
    extras: rest,
    amountKzt: Number(o.amount_kzt) || 0,
    refundedKzt: back,
    status: `${status} · № ${orderNumberLabel(o)}`,
    order: {
      id: o.id,
      number: o.number,
      refundable: o.status === "paid" || o.status === "partially_refunded",
      paid: o.status === "paid" || o.status === "partially_refunded",
      remainingKzt: Math.max(0, (Number(o.amount_kzt) || 0) - back),
    },
  };
}

/** Р6а: потраченный зачёт Рода — у заказа книги, за которую он дан (неизрасходованный при возврате сгорает сам). */
function withRodCredit(price: FamilyPrice, familyId: string, orders: readonly OrderV2Pick[]): FamilyPrice {
  if (!price.order?.paid) return price;
  for (const o of orders) {
    const kzt = o.family_id === familyId && (o.status === "paid" || o.status === "partially_refunded") ? (o.items ?? []).reduce((s, l) => s + (l.rodCreditKzt ?? 0), 0) : 0;
    if (kzt > 0) return { ...price, rodCredit: { kzt, number: o.number } };
  }
  return price;
}

const V2_RANK: Record<string, number> = { paid: 3, partially_refunded: 3, pending: 2, created: 2, refunded: 1 };

/** S1а: последний заказ КНИГИ в orders (оплаченный важнее ждущего, ждущий — возвращённого; неудачные не считаются). */
function latestOrdersV2(orders: readonly OrderV2Pick[]): Map<string, OrderV2Pick> {
  const m = new Map<string, OrderV2Pick>();
  for (const o of orders) {
    const r = V2_RANK[o.status];
    if (!r || !(o.items ?? []).some((l) => isBookLine(l.sku))) continue;
    const cur = m.get(o.family_id);
    const rc = cur ? V2_RANK[cur.status]! : 0;
    if (!cur || r > rc || (r === rc && o.created_at > cur.created_at)) m.set(o.family_id, o);
  }
  return m;
}

/** S1а: отдельные покупки в orders (без книги) — оплаченные и возвращённые, по времени. */
function addonOrdersV2(orders: readonly OrderV2Pick[]): Map<string, FamilyPrice[]> {
  const m = new Map<string, FamilyPrice[]>();
  for (const o of [...orders].sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0))) {
    if ((o.status !== "paid" && o.status !== "partially_refunded" && o.status !== "refunded") || (o.items ?? []).some((l) => isBookLine(l.sku))) continue;
    m.set(o.family_id, [...(m.get(o.family_id) ?? []), priceOfOrderV2(o)]);
  }
  return m;
}

function latestBooks(books: BookPick[]): Map<string, BookPick> {
  const m = new Map<string, BookPick>();
  for (const b of books) {
    const cur = m.get(b.family_id);
    if (!cur || b.created_at > cur.created_at) m.set(b.family_id, b);
  }
  return m;
}

export type AdminPrivacyView = { revealed: ReadonlySet<string>; salt: string | undefined };

const CLOSED: AdminPrivacyView = { revealed: new Set(), salt: undefined };

export function buildAdminFamilies(r: AdminFamilyRows, privacy: AdminPrivacyView = CLOSED): AdminFamily[] {
  const books = latestBooks(r.books);
  const orders = latestOrders(r.orders);
  const addons = addonOrders(r.orders);
  // S1а: с флагом payments_v2 «Цена книги» — из orders; заказа книги в orders нет — прежняя строка из demo_orders
  const ordersV2 = latestOrdersV2(r.ordersV2 ?? []);
  const addonsV2 = addonOrdersV2(r.ordersV2 ?? []);
  const familyOfStory = new Map(r.stories.map((s) => [s.id, s.family_id]));
  const ai = new Map<string, number>();
  for (const u of r.usage) {
    const fam = usageFamily(u, familyOfStory);
    if (fam) ai.set(fam, (ai.get(fam) ?? 0) + (Number(u.cost_usd) || 0));
  }
  // #446: костяк последней сессии семьи и её рассказы — «пробелы» (пустые must)
  const spines = new Map<string, SpinePick>();
  for (const sp of r.spines ?? []) {
    const prev = spines.get(sp.family_id);
    if (!prev || sp.started_at > prev.started_at) spines.set(sp.family_id, sp);
  }
  const storiesOf = new Map<string, StoryPick[]>();
  if (spines.size > 0) for (const s of r.stories) if (spines.has(s.family_id)) storiesOf.set(s.family_id, [...(storiesOf.get(s.family_id) ?? []), s]);
  const chapters = new Map<string, AdminFamily["chapters"]>();
  for (const s of r.stories) {
    if (s.parent_story_id || s.status === "skipped") continue; // уточнение — часть основной; отказ — главы не будет
    const c = chapters.get(s.family_id) ?? { ready: 0, total: 0, failed: 0 };
    c.total += 1;
    if (s.status === "ready") c.ready += 1;
    if (s.status === "failed") c.failed += 1;
    chapters.set(s.family_id, c);
  }
  return [...r.families]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((f): AdminFamily => {
      const open = canSeeFamily(f, privacy.revealed);
      const t = open && f.access_token ? encodeURIComponent(f.access_token) : null;
      const b = books.get(f.id);
      const o = orders.get(f.id);
      const o2 = ordersV2.get(f.id);
      return {
        id: f.id,
        shortId: f.id.slice(0, 8),
        label: familyTitle(f, privacy.revealed, privacy.salt),
        pseudo: pseudo(f.id, privacy.salt),
        open,
        revealed: open && !f.is_demo,
        place: f.place !== undefined ? f.place : isKioskSource(f.source) ? "киоск АКНЦ" : null,
        isDemo: f.is_demo,
        createdAt: f.created_at,
        chapters: chapters.get(f.id) ?? { ready: 0, total: 0, failed: 0 },
        book: { status: b?.status ?? "none", pages: b?.page_count ?? null },
        price: o2 ? withRodCredit(priceOfOrderV2(o2), f.id, r.ordersV2 ?? []) : o ? priceOfOrder(o) : null,
        addons: [...(addons.get(f.id) ?? []), ...(addonsV2.get(f.id) ?? [])],
        aiUsd: Math.round((ai.get(f.id) ?? 0) * 10_000) / 10_000,
        links: t ? { family: `/f/${t}`, book: `/book/${t}`, names: `/f/${t}/names` } : null,
        labs: Array.isArray(f.labs) ? [...f.labs] : [],
        gaps: familyGaps(spines.get(f.id)?.spine, storiesOf.get(f.id) ?? []),
      };
    });
}

export type SourceView = "all" | "family" | "kiosk";

export function filterAdminFamilies(list: AdminFamily[], view: SourceView, hideDemo: boolean): AdminFamily[] {
  return list.filter((f) => (view === "all" || (f.place ? "kiosk" : "family") === view) && !(hideDemo && f.isDemo));
}

/** Т12 (#1064): сколько карточек показываем сразу; «Показать ещё» добавляет столько же. */
export const FAMILIES_PAGE = 30;

/** ?n= → сколько карточек показать: число (не меньше страницы, не больше 5 000) или «all» (все). Иначе — страница. */
export function familiesLimit(raw: unknown): number {
  if (raw === "all") return Number.POSITIVE_INFINITY;
  const n = typeof raw === "string" && /^\d{1,5}$/.test(raw) ? Number(raw) : FAMILIES_PAGE;
  return Math.min(5_000, Math.max(FAMILIES_PAGE, n));
}

/**
 * #1064: на 65+ семьях серверное действие (нажатие флага) перерисовывало всю страницу: в CI-замере при CPU ×4 медиана нажатия
 * ≈ 9,7 с (≈ 13 700 узлов DOM). Показываем первые `limit` карточек (новые первыми) и всегда — «закреплённые»: демо, открытые
 * («Показать данные семьи») и семью, с которой только что работали (?lab=). Итоги и счётчики флагов считаются по полному списку.
 */
export function pageAdminFamilies<T extends { id: string }>(list: readonly T[], limit: number, pinned: (f: T) => boolean): { shown: T[]; hidden: number } {
  const shown = list.filter((f, i) => i < limit || pinned(f));
  return { shown, hidden: list.length - shown.length };
}

export interface AdminFamiliesTotals {
  families: number;
  family: number;
  kiosk: number;
  withOrder: number;
  /** Сумма заказов: книги и отдельные покупки — «Сказка 2.0», язык (демо — денег нет) */
  ordersKzt: number;
  readyChapters: number;
  aiUsd: number;
}

// П2 (#1055): заказ закрыт возвратом «за вычетом» — удержанное осталось у нас
const counted = (p: FamilyPrice | null) => (!p ? 0 : p.order && !p.order.paid && !p.refundedKzt ? 0 : p.amountKzt - (p.refundedKzt ?? 0));

export function totals(list: AdminFamily[]): AdminFamiliesTotals {
  return {
    families: list.length,
    family: list.filter((f) => !f.place).length,
    kiosk: list.filter((f) => f.place).length,
    withOrder: list.filter((f) => f.price).length,
    // S1а: у заказов orders в сумму идут только оплаченные (не возврат и не «ждёт оплаты»)
    ordersKzt: list.reduce((s, f) => s + counted(f.price) + f.addons.reduce((a, x) => a + counted(x), 0), 0),
    readyChapters: list.reduce((s, f) => s + f.chapters.ready, 0),
    aiUsd: Math.round(list.reduce((s, f) => s + f.aiUsd, 0) * 100) / 100,
  };
}

/** #223: сколько семей с флагом в labs — для списка флагов в /admin/families. */
export function labsCount(list: AdminFamily[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const f of list) for (const l of new Set(f.labs)) m.set(l, (m.get(l) ?? 0) + 1);
  return m;
}
