import "server-only";
// Доступ к сказке и одна перегенерация (#532, флаги little_story / tales_v2; решения Данила 01.12).
//   • «История для самых маленьких» (little) — ПОДАРОК: открывается, когда книга записана целиком (lib/book/complete.ts),
//     или если доп «Сказка для внуков» оплачен вместе с книгой (старое предложение — не отнимаем);
//   • «Сказка 2.0» (tale2) — отдельная демо-покупка (lib/payments → demo_orders product = "tale2").
// Строка tale_access на семью и продукт: источник доступа и rewrites_left — сколько раз ещё можно «Написать заново».
// Счётчик меняется сравнением-с-обменом (update … where rewrites_left = n): два нажатия разом не дадут две перегенерации.
// Без базы — память процесса (локально и в тестах). База — через lib/db/tale (А3-6: Kysely или supabase-js).
import { taleDb } from "@/lib/db/tale";
import { isSeededFixture } from "@/lib/fixture";
import { checkoutTale2Demo, type SaveTaleOrder } from "@/lib/payments";
import { hasRight, paymentsV2, serverPayments } from "@/lib/payments/server";
import { paidPath, taleFailPath } from "@/lib/payments/paths";
import { sumKey } from "@/lib/payments/rod/view";
import { PaymentError } from "@/lib/payments/service";
import { startPayment } from "@/lib/payments/start";
import type { TaleAccess } from "@/lib/types";
import type { TaleKind } from "./types";

/** Ошибка базы с префиксом, как раньше («доступ к сказке: <текст>»). */
const fail = (what: string) => (e: unknown): never => {
  throw new Error(`${what}: ${e instanceof Error ? e.message : "ошибка базы"}`);
};

/** Сколько раз можно «Написать заново» после первой сказки (решение Данила 01.12, #532 п. 5) */
export const TALE_REWRITES = 1;

type Row = TaleAccess;
const g = globalThis as { __taleAccess?: Map<string, Row>; __taleOrders?: { family_id: string; product: string; extras: string[]; amount_kzt: number }[] };
const mem = () => (g.__taleAccess ??= new Map());
const key = (familyId: string, kind: TaleKind) => `${familyId}:${kind}`;

/**
 * Демо-семьи сцены (I12): сказку на питче можно переписывать сколько угодно — сброс демо всё равно вернёт её.
 * 2B: только фикстура (lib/fixture → SEEDED_FIXTURE_IDS; staging, CI). Демо прода «Пак» и «Хан» — как все семьи (одна
 * перегенерация): их сказку никто не пересоздаёт.
 */
export const isStageFamily = (familyId: string) => isSeededFixture(familyId);

export async function getTaleAccess(familyId: string, kind: TaleKind): Promise<Row | null> {
  const db = taleDb();
  if (!db) return structuredClone(mem().get(key(familyId, kind)) ?? null);
  return db.getAccess(familyId, kind).catch(fail("доступ к сказке"));
}

/** Открыть доступ (повтор — без изменений: уже открытый доступ и его счётчик не трогаем). */
export async function grantTaleAccess(familyId: string, kind: TaleKind, source: Row["source"], orderId: string | null = null): Promise<Row> {
  const db = taleDb();
  if (!db) {
    const k = key(familyId, kind);
    const now = new Date().toISOString();
    if (!mem().has(k)) {
      mem().set(k, { id: crypto.randomUUID(), family_id: familyId, kind, source, order_id: orderId, rewrites_left: TALE_REWRITES, created_at: now, updated_at: now });
    }
    return structuredClone(mem().get(k)!);
  }
  await db.grantAccess({ family_id: familyId, kind, source, order_id: orderId, rewrites_left: TALE_REWRITES }).catch(fail("доступ к сказке"));
  const row = await getTaleAccess(familyId, kind);
  if (!row) throw new Error("доступ к сказке: строка не записалась");
  return row;
}

/**
 * Списать одну перегенерацию. false — не осталось (или параллельное нажатие уже списало последнюю).
 * Демо-семьи сцены не списывают.
 */
export async function spendTaleRewrite(familyId: string, kind: TaleKind): Promise<boolean> {
  if (isStageFamily(familyId)) return true;
  const db = taleDb();
  if (!db) {
    const row = mem().get(key(familyId, kind));
    if (!row || row.rewrites_left <= 0) return false;
    row.rewrites_left -= 1;
    return true;
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    const row = await getTaleAccess(familyId, kind);
    if (!row || row.rewrites_left <= 0) return false;
    if (await db.swapRewrites(row.id, row.rewrites_left, row.rewrites_left - 1).catch(fail("перегенерация сказки"))) return true;
  }
  return false;
}

/** Вернуть перегенерацию: «Написать заново» не получилось (модели заняты) — попытка не сгорает, прежняя сказка на месте. */
export async function refundTaleRewrite(familyId: string, kind: TaleKind): Promise<void> {
  if (isStageFamily(familyId)) return;
  const db = taleDb();
  if (!db) {
    const row = mem().get(key(familyId, kind));
    if (row) row.rewrites_left = Math.min(TALE_REWRITES, row.rewrites_left + 1);
    return;
  }
  const row = await getTaleAccess(familyId, kind);
  if (!row || row.rewrites_left >= TALE_REWRITES) return;
  await db.swapRewrites(row.id, row.rewrites_left, row.rewrites_left + 1).catch((e: unknown) => console.error(`[tale] вернуть перегенерацию ${familyId}:`, e instanceof Error ? e.message : e));
}

/** Демо-заказ «Сказки 2.0» → demo_orders (product = "tale2"); без Supabase — память. */
const saveTaleOrder: SaveTaleOrder = async (row) => {
  const db = taleDb();
  if (!db) {
    (g.__taleOrders ??= []).push(row);
    return crypto.randomUUID();
  }
  return db.insertTaleOrder(row).catch(fail("demo_orders insert"));
};

/**
 * Купить «Сказку 2.0» (демо): заказ + доступ. Уже куплена — тот же доступ без второго заказа. Двойной тап — второй вызов
 * получает тот же промис (в одном процессе); на разных серверах повтор упрётся в unique (family_id, kind) доступа.
 */
export function buyTale2(familyId: string, expectKzt?: number, from: BuyFrom | null = null): Promise<Tale2Bought> {
  const prev = buying.get(familyId);
  if (prev) return prev;
  const run = (async (): Promise<Tale2Bought> => {
    const open = (access: Row): Tale2Bought => ({ access, redirectUrl: null });
    const have = await getTaleAccess(familyId, "tale2");
    if (paymentsV2()) {
      // S1а: право «сказка» — entitlements; доступ (счётчик «Написать заново») — tale_access, как раньше
      if (have && (await tale2Paid(familyId, true))) return open(have);
      // Ц9: право уже есть (его купил центр с баланса), а строки доступа нет — открываем без второй оплаты
      if (!have && (await tale2Paid(familyId, false))) return open(await grantTaleAccess(familyId, "tale2", "purchase", null));
      // tale_access.order_id ссылается на demo_orders — заказ orders связан с правом через entitlements, здесь null
      const redirectUrl = await buyTale2V2(familyId, expectKzt, from);
      // банк: доступ откроет его уведомление (onPaid)
      if (redirectUrl) return { access: null, redirectUrl };
      return open(await grantTaleAccess(familyId, "tale2", "purchase", null));
    }
    if (have) return open(have);
    // #1901: доп «Сказка для внуков» уже оплачен вместе с книгой — второго заказа нет
    if (await taleExtraPaid(familyId)) return open(await grantTaleAccess(familyId, "tale2", "order", null));
    const pay = await checkoutTale2Demo(saveTaleOrder, { familyId });
    return open(await grantTaleAccess(familyId, "tale2", "purchase", pay.orderId));
  })();
  buying.set(familyId, run);
  run.then(
    () => buying.delete(familyId),
    () => buying.delete(familyId),
  );
  return run;
}
const buying = new Map<string, Promise<Tale2Bought>>();

/** Откуда покупают: адрес сайта и ссылка книги — сюда банк вернёт семью */
export interface BuyFrom {
  origin: string;
  token: string;
}
/** Куплено — доступ; платит банк — адрес его страницы (2А, #1900) */
export interface Tale2Bought {
  access: Row | null;
  redirectUrl: string | null;
}

/**
 * S1а (флаг payments_v2): «Сказка» куплена — право tale2 в entitlements; строк права нет — старый путь: есть строка
 * tale_access (haveAccess), как до флага. После возврата право снято — сказка закрыта, хоть строка tale_access и есть.
 */
export async function tale2Paid(familyId: string, haveAccess: boolean): Promise<boolean> {
  if (!paymentsV2()) return haveAccess;
  return hasRight(familyId, "tale2", async () => haveAccess);
}

/**
 * S3a: ключ идемпотентности заказа «Сказки» — семья + минута (как у языка книги и autoKey ручки оплаты). Раньше ключ был
 * случайным: двойное нажатие на двух экземплярах сервера (замок buying — в памяти одного процесса) давало два заказа.
 */
export function tale2OrderKey(familyId: string, now: Date = new Date()): string {
  return `tale2:${familyId}:${Math.floor(now.getTime() / 60_000)}`;
}

/** S1а: покупка «Сказки» — заказ в orders → платёж провайдера (демо: уведомление тем же путём) → право. Ответ — страница банка или null. */
async function buyTale2V2(familyId: string, expectKzt?: number, from: BuyFrom | null = null): Promise<string | null> {
  const p = serverPayments(from ? { payPage: (id) => `/checkout/${encodeURIComponent(from.token)}/pay?order=${id}` } : {});
  const r = await p.createOrder({ familyId, items: [{ sku: "extra.tale2" }], idempotencyKey: `${tale2OrderKey(familyId)}${sumKey(expectKzt)}`, ...(expectKzt !== undefined ? { expectKzt } : {}) });
  const { order, redirectUrl } = await startPayment(p, r.order, { origin: from?.origin ?? "", paid: from ? paidPath(from.token) : "/", failed: from ? taleFailPath(from.token) : "/" });
  if (order.status === "paid") return null;
  if (!redirectUrl) throw PaymentError.of("not_paid", "api.pay.failed");
  return redirectUrl;
}

/** Доп «Сказка для внуков» оплачен вместе с книгой (demo_orders.extras содержит "tale") — старое предложение. */
export async function taleExtraPaid(familyId: string): Promise<boolean> {
  if (paymentsV2()) return hasRight(familyId, "tale_legacy", () => taleExtraPaidLegacy(familyId));
  return taleExtraPaidLegacy(familyId);
}

async function taleExtraPaidLegacy(familyId: string): Promise<boolean> {
  const db = taleDb();
  if (!db) {
    const { getDemoOrderStore } = await import("@/app/api/checkout/orders");
    const o = await getDemoOrderStore().latestPaid(familyId);
    return Boolean(o?.extras.includes("tale"));
  }
  try {
    return (await db.paidOrderExtras(familyId)).some((extras) => Array.isArray(extras) && extras.includes("tale"));
  } catch {
    return false;
  }
}
