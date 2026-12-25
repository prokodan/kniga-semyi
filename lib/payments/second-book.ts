import "server-only";
// И2 (флаг books_nav; решение Данила 22.12 по #1705, #1687, #1684): «−20 % — только на вторую оплаченную книгу аккаунта, откуда бы её
// ни начали; третья и дальше — полная цена». Здесь одно место, которое считает «сколько других книг уже оплачено», и для цены
// (payerBooksOf в server.ts → оплата, экран тарифов), и для обещания на экране (newBookDiscount) — разойтись им негде.
//
// Чьи книги считаем:
//   • у книги есть владелец — книги, где этот аккаунт вправе платить (владелец), во всех регионах. Книга соавтора — не его книга;
//     переданная книга — книга нового владельца;
//   • владельца нет, но начали её по ссылке книги с владельцем (вышли из аккаунта, личная ссылка) — считаем по нему же;
//   • аккаунта нет нигде — null: цена как до флага, по связи family_payers.
// К книгам аккаунта добавляем связанные с ними книги БЕЗ владельца: первую купили по ссылке без входа, вторую начали уже с аккаунтом —
// скидка на вторую остаётся, а третья её не получит. Связанная книга с другим владельцем — чужая, не считаем.
//
// Ц9 (centers_v1, docs/v3/CENTERS.md §8.5): книга, которую подарил центр, — тоже «первая оплаченная», но только после списания с баланса
// центра (первая глава), а у бесплатного центра — после передачи. Условие одно на цену и обещание: lib/centers/second-book.ts.
//
// Сбой чтения — исключение: цена без скидки, обещания нет (ловят вызывающие).
import { unstable_rethrow } from "next/navigation";
import { authService, currentAccount } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import { can, type FamilyRole } from "@/lib/authz";
import { familyForAction } from "@/lib/authz/server";
import { runInRegion } from "@/lib/db/region-scope";
import { flag } from "@/lib/flags";
import { isBookSku } from "./catalog";
import { paidBooksByRegion, paymentsV2, serverPayments } from "./server";
import type { OrderRow } from "./store";
import { withoutCenterBooks } from "@/lib/centers/lock";
import { centerBookCounts, countPaidBooks } from "@/lib/centers/second-book";

/** Кто платит: аккаунт и чтение его книг (сервис входа). */
export interface Buyer {
  accountId: string;
  service: {
    myFamilies(accountId: string): Promise<MyFamily[]>;
    emailHmacOf(accountId: string): Promise<string | null>;
  };
}

/** Считаем скидку по аккаунту: решает окружение (как booksNavOn), поэтому цена и обещание переключаются вместе. */
export const accountDiscountOn = (): boolean => flag("books_nav") && paymentsV2();

const mayPay = (accountId: string, familyId: string, role: FamilyRole) => can({ kind: "member", familyId, role, accountId, fresh: false }, { action: "pay", family: { id: familyId } }) === "ok";

/** Владелец книги или null; вход выключен или не настроен — владельцев нет. */
async function ownerOf(familyId: string): Promise<Buyer | null> {
  const auth = authService();
  if (!auth.ok) return null;
  const accountId = await auth.service.bookOwner(familyId);
  return accountId ? { accountId, service: auth.service } : null;
}

async function countPaid(families: readonly string[]): Promise<number> {
  const p = serverPayments();
  const counts = await Promise.all(families.map(async (id) => countPaidBooks(id, await p.ownedBooksOf(id))));
  return counts.reduce((sum, n) => sum + n, 0);
}

/** Оплаченные книги аккаунта в других регионах (regions_v1), кроме `known`. */
async function paidElsewhere(buyer: Buyer, known: ReadonlySet<string>): Promise<number> {
  if (!flag("regions_v1")) return 0;
  const { otherRegionBooks } = await import("@/lib/regions/peer-server");
  const hmac = await buyer.service.emailHmacOf(buyer.accountId);
  const there = hmac ? await otherRegionBooks(hmac) : [];
  return paidBooksByRegion(there.filter((b) => b.status === "active" && !known.has(b.id) && mayPay(buyer.accountId, b.id, b.role)).map((b) => ({ familyId: b.id, region: b.region })));
}

/** Сколько РАЗНЫХ книг оплатил аккаунт, кроме книги `except`; `linked` — книги, связанные с той, чью цену считаем. */
function accountPaidBooks(buyer: Buyer, linked: readonly string[], except: string | null): Promise<number> {
  // книги аккаунта лежат там же, где его вход, — область запроса могла уйти в регион открытой книги
  return runInRegion(null, () => paidHere(buyer, linked, except));
}

async function paidHere(buyer: Buyer, linked: readonly string[], except: string | null): Promise<number> {
  const here = await booksHere(buyer, linked, except);
  return (await countPaid(here)) + (await paidElsewhere(buyer, new Set([...here, ...(except ? [except] : [])])));
}

/** Книги аккаунта в этой базе, кроме `except`: свои и связанные с ними без владельца. */
async function booksHere(buyer: Buyer, linked: readonly string[], except: string | null): Promise<string[]> {
  const store = serverPayments().store;
  const mine = (await buyer.service.myFamilies(buyer.accountId)).filter((b) => mayPay(buyer.accountId, b.family_id, b.role)).map((b) => b.family_id);
  const around = await Promise.all(mine.filter((id) => id !== except).map(async (id) => [...(await store.payerGroup(id)), ...(await store.payerFamilies(id))]));
  const own = new Set(mine);
  const others = [...new Set([...linked, ...around.flat()])].filter((id) => id !== except && !own.has(id));
  const free = await Promise.all(others.map(async (id) => ((await ownerOf(id)) ? null : id)));
  return withoutCenterBooks([...mine.filter((id) => id !== except), ...free.filter((id) => id !== null)]);
}

/** Цена: сколько других книг уже оплатил аккаунт этой книги. null — аккаунта нет или флаг выключен: считать как раньше. */
export async function accountBooksFor(familyId: string): Promise<number | null> {
  if (!accountDiscountOn()) return null;
  const group = await serverPayments().store.payerGroup(familyId); // первым идёт плательщик
  const buyer = (await ownerOf(familyId)) ?? (group[0] ? await ownerOf(group[0]) : null);
  return buyer ? accountPaidBooks(buyer, group, familyId) : null;
}

/**
 * П2 (#1055): семьи покупателя этой книги вместе с ней — чьи книги решают, вычитать ли скидку второй при возврате первой. Тот же круг,
 * что у цены: по аккаунту (books_nav), иначе по связи family_payers — плательщик, его другие книги и книги, начатые от этой.
 */
export async function buyerFamilies(familyId: string): Promise<string[]> {
  const store = serverPayments().store;
  return runInRegion(null, async () => {
    const [group, children] = await Promise.all([store.payerGroup(familyId), store.payerFamilies(familyId)]);
    const buyer = accountDiscountOn() ? ((await ownerOf(familyId)) ?? (group[0] ? await ownerOf(group[0]) : null)) : null;
    const others = buyer ? await booksHere(buyer, [...group, ...children], familyId) : [...group, ...children];
    return [...new Set([familyId, ...others])];
  });
}

/** Р6а: сколько РАЗНЫХ книг уже оплачено у этой семьи и у её владельца вместе — для «первой книги аккаунта» (скидка Рода). */
export async function ownerPaidBooks(familyId: string): Promise<number> {
  const [own, buyer] = await Promise.all([countPaid([familyId]), ownerOf(familyId)]);
  return own + (buyer ? await accountPaidBooks(buyer, await serverPayments().store.payerGroup(familyId), familyId) : 0);
}

/**
 * Р6а: этот заказ — первая из оплаченных книг владельца. Книги, оплаченные позже, не мешают; о книге другого региона знаем только
 * «оплачена», без даты, — тогда ответ «нет» (зачёт не даём, лишнего не обещаем).
 */
export async function firstPaidBook(order: Pick<OrderRow, "id" | "family_id" | "paid_at">): Promise<boolean> {
  const { family_id: familyId } = order;
  const buyer = await ownerOf(familyId);
  if (!buyer) return false;
  const store = serverPayments().store;
  const before = async (id: string) => {
    const [ents, legacy] = await Promise.all([store.entitlementsOf(id), store.legacyOrders(id)]);
    const at = Date.parse(order.paid_at ?? "");
    const all = ents.filter((e) => isBookSku(e.sku) && e.order_id !== order.id);
    // Ц9: подарок центра без первой главы ещё не «первая оплаченная» — то же условие, что у «второй книги»
    const rights = all.some((e) => e.source === "org") && !(await centerBookCounts(id)) ? all.filter((e) => e.source !== "org") : all;
    return rights.some((e) => !e.revoked_at && Date.parse(e.granted_at) <= at) || (!all.length && legacy.some((o) => o.product === "digital" || o.product === "print"));
  };
  if (await before(familyId)) return false;
  const linked = await store.payerGroup(familyId);
  return runInRegion(null, async () => {
    const here = await booksHere(buyer, linked, familyId);
    if ((await Promise.all(here.map(before))).some(Boolean)) return false;
    return (await paidElsewhere(buyer, new Set([...here, familyId]))) === 0;
  });
}

/**
 * Обещание: выйдет ли со скидкой «вторая книга» книга, которую СЕЙЧАС начнёт этот аккаунт (null — не вошёл) от книги-плательщика
 * payerFamilyId (null — без неё). Счёт тот же, что у цены сразу после создания книги; сбой — «скидки нет», а не догадка.
 */
export async function newBookDiscount(me: Buyer | null, payerFamilyId: string | null): Promise<boolean> {
  if (!accountDiscountOn()) return false;
  try {
    const linked = payerFamilyId ? [payerFamilyId, ...(await serverPayments().store.payerFamilies(payerFamilyId))] : [];
    const buyer = me ?? (payerFamilyId ? await ownerOf(payerFamilyId) : null);
    return (buyer ? await accountPaidBooks(buyer, linked, null) : await countPaid(linked)) === 1;
  } catch (e) {
    console.warn("[payments] скидка на новую книгу:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * То же для экрана: кто открыл страницу и по какой ссылке начнут книгу. Плательщик — по тому же праву «pay», что в POST /api/families:
 * по чужой ссылке связи не будет. null — books_nav выключен, экран решает по-старому (оплата v2 скидку даёт).
 */
export async function newBookOffer(from: string | null | undefined): Promise<{ discount: boolean } | null> {
  if (!paymentsV2()) return { discount: false }; // #1755: старая оплата скидки на вторую книгу не даёт — не обещаем нигде
  if (!flag("books_nav")) return null;
  try {
    const [me, payer] = await Promise.all([currentAccount(), from ? runInRegion(null, () => familyForAction(from, "pay")) : null]);
    return { discount: await newBookDiscount(me, payer?.family.id ?? null) };
  } catch (e) {
    unstable_rethrow(e);
    console.warn("[payments] обещание скидки:", e instanceof Error ? e.message : e);
    return { discount: false };
  }
}
