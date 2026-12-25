import "server-only";
// 2А (#1910; флаг payments_v2): адрес доставки печатной книги. До оплаты — спросили и записали, оператор видит его в «Печати»
// (/admin/families, показ — в журнал доступа семьи), после вручения — стёрли.
// Шифрование: ключом семьи (как вопросы родных — lib/db/kin/fields.ts, свой AAD): переезжает и уничтожается вместе с семьёй.
// Шифрование файлов в окружении не включено — ключом аккаунтов региона (как адреса центров, lib/centers/secret.ts). Нет ни того
// ни другого — не пишем: открытого текста в базе не бывает.
import { regionAuthKeys } from "@/lib/auth/config";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { AccessError } from "@/lib/db/access";
import { openWith, parseSealed, sealPlain, sealWith } from "@/lib/db/kin/fields";
import { deliveryStore, type DeliveryRow, type DeliveryStore } from "@/lib/db/payments/deliveries";
import { familyRegion } from "@/lib/db/region-scope";
import { filesEncState } from "@/lib/db/storage/files-enc";
import { dataRegion } from "@/lib/hosting";
import type { T } from "@/lib/i18n/translate";
import { DEFAULT_DATA_REGION, regionInfo } from "@/lib/regions/registry";
import { checkDelivery, needsDelivery, type Delivery } from "./delivery";
import { isPaidStatus, type OrderRow, type PaymentsStore } from "./store";

const DAY = 86_400_000;
/** Оператор забыл отметить «Вручена» — адрес всё равно стирается. */
export const SHIPPED_KEEP_DAYS = 30;
/** Заказ закрыт без печати: сутки — столько же, сколько живёт неоплаченный заказ (запоздалая оплата ещё найдёт адрес). */
export const CLOSED_KEEP_DAYS = 1;
/** #2052: часть денег вернули, книгу так и не отправили, заказ с тех пор не трогали. Печатаем всё-таки — семья укажет адрес заново. */
export const PARTLY_KEEP_DAYS = 60;

const aad = (o: { family_id: string; order_id: string }) => `print:${o.family_id.toLowerCase()}:${o.order_id.toLowerCase()}:delivery`;

async function familyKeys() {
  const region = familyRegion();
  if (!filesEncState(process.env, region).active) return null;
  return (await import("@/lib/db/keys/server")).familyKeysFor(region);
}

function regionKey(): Buffer | null {
  // «eu» — ещё и «регион не найден»: база тогда этой выкладки (sqlFor), и ключ её же (kz1 без общего индекса регионов)
  const own = dataRegion();
  const region = familyRegion() === DEFAULT_DATA_REGION ? own : familyRegion();
  return regionAuthKeys(region, own, regionInfo(region)?.envPrefix ?? null)?.key ?? null;
}

async function seal(store: DeliveryStore, o: { family_id: string; order_id: string }, text: string): Promise<string | null> {
  const keys = await familyKeys();
  if (keys) {
    const { version, key } = await keys.forWrite(o.family_id);
    try {
      return sealWith(key, version, text, aad(o));
    } finally {
      key.fill(0);
    }
  }
  const key = regionKey();
  if (key) return encryptField(key, text, aad(o));
  return store.memory ? sealPlain(text) : null;
}

async function open(store: DeliveryStore, r: DeliveryRow): Promise<string | null> {
  const v = parseSealed(r.delivery_enc);
  if (v?.kind === "plain") return store.memory ? v.text : null;
  if (!v) {
    const key = regionKey();
    return key ? decryptField(key, r.delivery_enc, aad(r)) : null;
  }
  try {
    const key = await (await familyKeys())!.forRead(r.family_id, v.version);
    try {
      return openWith(key, v.data, aad(r));
    } finally {
      key.fill(0);
    }
  } catch {
    return null; // ключа нет или строка чужая — как будто адреса нет, страница не падает
  }
}

const orderKey = (o: Pick<OrderRow, "id" | "family_id">) => ({ order_id: o.id, family_id: o.family_id });
export const isPrintOrder = (o: Pick<OrderRow, "items">): boolean => o.items.some((l) => needsDelivery(l.sku));
/** Адрес ещё можно указать или поправить: книга не в типографии. */
export const deliveryOpen = (o: Pick<OrderRow, "items" | "status" | "print_stage">): boolean => isPrintOrder(o) && !o.print_stage && o.status !== "refunded";

/** Кабинет: поправить адрес — пока книга не в типографии; указать недостающий — пока её не отправили. */
export async function deliveryEditable(o: Pick<OrderRow, "id" | "family_id" | "items" | "status" | "print_stage">): Promise<boolean> {
  return deliveryOpen(o) || (isPrintOrder(o) && o.print_stage === "sent_to_print" && o.status !== "refunded" && !(await hasDelivery(o)));
}

/** false — хранить негде или нечем шифровать: печать не продаём. */
export async function saveDelivery(o: Pick<OrderRow, "id" | "family_id">, d: Delivery): Promise<boolean> {
  const store = deliveryStore();
  if (!store) return false;
  const enc = await seal(store, orderKey(o), JSON.stringify(checkDelivery(d).value));
  if (!enc) return false;
  await store.put({ ...orderKey(o), delivery_enc: enc });
  return true;
}

/** Для ручек оплаты: адрес не сохранился (нет ключа, сбой базы) — понятный отказ до списания. */
export async function saveDeliveryOrStop(t: T, o: Pick<OrderRow, "id" | "family_id">, d: Delivery): Promise<void> {
  const saved = await saveDelivery(o, d).catch((e: unknown) => {
    console.error("[payments] адрес печати:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return false;
  });
  if (!saved) throw new AccessError("bad_request", t("api.pay.deliveryDown"));
}

/** null — адреса нет: не указали, уже стёрли или он не читается. */
export async function readDelivery(o: Pick<OrderRow, "id" | "family_id">): Promise<Delivery | null> {
  const store = deliveryStore();
  const row = store ? await store.get(o.id) : null;
  if (!store || !row || row.family_id !== o.family_id) return null;
  const plain = await open(store, row);
  if (!plain) return null;
  try {
    const { value, bad } = checkDelivery(JSON.parse(plain) as Partial<Delivery>);
    return bad.length ? null : value;
  } catch {
    return null;
  }
}

export async function hasDelivery(o: Pick<OrderRow, "id" | "family_id">): Promise<boolean> {
  return (await readDelivery(o).catch(() => null)) !== null;
}

/** Цена изменилась перед оплатой — вместо прежнего заказа новый: адрес едет за ним. */
export async function moveDelivery(from: Pick<OrderRow, "id" | "family_id">, to: Pick<OrderRow, "id" | "family_id">): Promise<void> {
  if (from.id === to.id) return;
  const d = await readDelivery(from);
  if (d && (await saveDelivery(to, d))) await deliveryStore()?.erase(from.id);
}

export async function eraseDelivery(orderId: string): Promise<boolean> {
  return (await deliveryStore()?.erase(orderId)) ?? false;
}

/** Стереть то, что больше не нужно (зовёт сверка оплат). */
export async function eraseStaleDeliveries(now: Date = new Date()): Promise<number> {
  const ago = (days: number) => new Date(now.getTime() - days * DAY).toISOString();
  return (await deliveryStore()?.eraseStale({ closedBefore: ago(CLOSED_KEEP_DAYS), shippedBefore: ago(SHIPPED_KEEP_DAYS), partlyBefore: ago(PARTLY_KEEP_DAYS) })) ?? 0;
}

/** Очередь печати для команды: ждут типографии или отправки, плюс отправленные, у которых адрес ещё не стёрт (ждут «Вручена»). */
export async function printQueueWithDeliveries(store: Pick<PaymentsStore, "printQueue" | "getOrder">, limit: number): Promise<{ orders: OrderRow[]; withAddress: string[] }> {
  const [orders, kept] = await Promise.all([
    store.printQueue(limit),
    (async () => (await deliveryStore()?.list(500)) ?? [])().catch((e: unknown) => {
      console.error("[payments] адреса печати:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
      return [];
    }),
  ]);
  const known = new Set(orders.map((o) => o.id));
  const rest = await Promise.all(kept.filter((r) => !known.has(r.order_id)).map((r) => store.getOrder(r.order_id)));
  const sent = rest.filter((o): o is OrderRow => o !== null && o.print_stage === "shipped" && isPaidStatus(o.status));
  return { orders: [...orders, ...sent], withAddress: kept.map((r) => r.order_id) };
}
