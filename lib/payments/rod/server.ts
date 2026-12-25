import "server-only";
// Р6а (флаг rod_discount, docs/v3/ROD.md §11): сборка скидки и зачёта Рода для сервера. Флаг выключен, выключен rod_v1 или payments_v2,
// нет базы — null: сервис оплаты считает как раньше и таблиц Рода не читает. Ф3: кому Род не открыт (lib/rod/shown.ts), скидки и зачёта нет —
// цена и экран как раньше.
import { rodMoneyStore } from "@/lib/db/rod";
import { rodDiscountBuilt, rodOpenNow } from "@/lib/rod/shown";
import { createRodMoney, NO_OFFER, type RodHook, type RodMoney, type RodOffer } from "./service";
import { openKeyOf } from "../service";
import { rodFor, rodView, type RodView } from "./view";

/** Счёт книг — тот же, что у «второй книги» (И2), но от флага books_nav не зависит: «первая книга» аккаунта одна при любых флагах. */
const books = () => import("../second-book");

export function rodMoney(): RodMoney | null {
  if (!rodDiscountBuilt()) return null;
  const store = rodMoneyStore();
  if (!store) return null;
  return createRodMoney({
    store,
    open: rodOpenNow,
    paidBooks: async (familyId) => (await books()).ownerPaidBooks(familyId),
    hasPaidBook: async (familyId) => (await (await import("../server")).serverPayments().ownedBooksOf(familyId)).length > 0,
    firstBook: async (order) => (await books()).firstPaidBook(order),
  });
}

export const rodHook = (): RodHook | undefined => rodMoney() ?? undefined;

const warn = (what: string, e: unknown) => console.warn(`[rod] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");

/**
 * Для экранов (Р6б): что положено этой книге — скидка, «ждём подтверждения», зачёт. То же самое увидит заказ. null — Рода нет вовсе или этой книге он не
 * открыт; сбой — «ничего не положено»: лучше промолчать, чем обещать.
 */
export async function rodOffer(familyId: string): Promise<RodOffer | null> {
  const m = rodMoney();
  if (!m) return null;
  try {
    const open = await rodOpenNow();
    if (!open.all && !open.to(await rodMoneyStore()?.owner(familyId))) return null;
    return await m.offer(familyId);
  } catch (e) {
    warn("скидка", e);
    return NO_OFFER;
  }
}

type Item = { sku: string; meta?: Record<string, string> };

/**
 * То же для экранов оплаты (Р6б) — без причин отказа: они могут говорить о чужой семье. null — Рода нет, экран как раньше.
 * item — что покупают: зачёт, которым уже платят за другое, в цену не войдёт (как и в заказе).
 */
export async function rodScreen(familyId: string, item: Item): Promise<RodView | null> {
  return rodForItem(await rodScreenAll(familyId), item);
}
/** Экран, где товаров много («Тариф и покупки»): общий вид, цену каждого — через rodForItem. */
export async function rodScreenAll(familyId: string): Promise<RodView | null> {
  const o = await rodOffer(familyId);
  return o && rodView(o);
}
export const rodForItem = (v: RodView | null, item: Item): RodView | null => rodFor(v, openKeyOf([item]));
/** Книга — цифра, доплата и печать: один товар */
export const BOOK_ITEM: Item = { sku: "book.digital.standard" };

/** Для письма «вас приняли»: появилась ли у книги скидка или зачёт. Только вид — сумм в письмах нет. */
export async function rodPerk(familyId: string): Promise<"discount" | "credit" | null> {
  const v = await rodScreenAll(familyId);
  return v?.rod ? "discount" : v?.note?.kind === "pending" || v?.note?.kind === "active" ? "credit" : null;
}

/** «Да, это наши» — книгу могли оплатить раньше: вернуть разницу зачётом. Сбой подтверждение не отменяет: зачёт выдаст следующий расчёт. */
export async function rodConfirmed(familyId: string): Promise<void> {
  await rodMoney()?.grant(familyId).catch((e: unknown) => (warn("зачёт", e), false));
}

/** Для оператора рядом с возвратом книги: зачёт за этот заказ и на что он потрачен. */
export async function rodCreditFor(orderId: string): ReturnType<RodMoney["creditFor"]> {
  return (await rodMoney()?.creditFor(orderId).catch((e: unknown) => (warn("зачёт заказа", e), null))) ?? null;
}
