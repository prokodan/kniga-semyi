import "server-only";
// П6 (флаг print_partners_v1, docs/v3/PRINT.md §7 «Центры»): заявка центра в общей очереди заказов печати. Заявка (org_prints) — то, что видит
// центр: адрес и единицы на балансе. Заказ печати (print_orders, source = center) — то, что ведём мы и типография. Дальше ведёт заказ: переход
// двигает и заявку той же транзакцией (lib/db/print/orders), поэтому единица тратится и возвращается ровно один раз.
// Всё здесь можно звать сколько угодно раз: заявка — один заказ, файл записывается один раз, переходы — с ключом.
import { requireCenterStore } from "@/lib/db/centers";
import { requireCareStore, type TeamPrint } from "@/lib/db/centers/care";
import { printOrders } from "@/lib/db/print/orders";
import { printFiles } from "@/lib/print/file";
import { cancellable, type PrintMove } from "@/lib/print/flow";
import { printPartnersOn } from "@/lib/print/on";
import type { PrintOrderRow, PrintOrderStore } from "@/lib/print/orders";
import { printPricing } from "@/lib/print/price";
import { HOME_COUNTRY, PRINT_ORDER_STATUSES, type PrintOrderStatus } from "@/lib/print/types";
import type { PrintStatus } from "@/lib/types";
import { packagePages } from "./print-package";

/** null — флаг выключен или базы нет: заявки идут прежним путём. */
export const centerOrders = (): PrintOrderStore | null => (printPartnersOn() ? printOrders() : null);

const say = (what: string, e: unknown) => console.error(`[centers] очередь печати, ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");

/** Семья книги: команде в списке заявок её не показываем, а заказу печати она нужна — по ней собирается файл. */
async function familyOf(p: Pick<TeamPrint, "org_id" | "org_book_id">): Promise<string | null> {
  return (await requireCenterStore().books(p.org_id)).find((b) => b.id === p.org_book_id)?.family_id ?? null;
}

/** Страна доставки — страна центра: в другой стране партнёра может не быть, тогда заказ ждёт у нас. */
async function countryOf(orgId: string): Promise<string> {
  const c = (await requireCenterStore().org(orgId))?.country ?? "";
  return /^[A-Z]{2}$/.test(c) ? c : HOME_COUNTRY;
}

/** Кто двигал заказ, когда он догонял прежнюю очередь: в ней письма и отметки уже были. */
export const OLD_QUEUE = "old-queue";

const DONE: readonly PrintOrderStatus[] = ["delivered", "cancelled"];
const OPEN = PRINT_ORDER_STATUSES.filter((s) => !DONE.includes(s));
/** Дорога заказа, который печатали в прежней очереди: по одному шагу до того места, где заявка уже стоит. */
const NEXT: Partial<Record<PrintOrderStatus, PrintMove>> = { paid: "take", declined: "take", new: "accept", accepted: "file_ok", file_problem: "file_ok", file_ok: "start_print", printing: "ready", ready: "send", sent: "deliver" };
const GOAL: Partial<Record<PrintStatus, readonly PrintOrderStatus[]>> = { printing: ["printing", "ready", "sent", "delivered", "defect"], sent: ["sent", "delivered", "defect"], handed: ["delivered", "defect"] };

/** Заявку уже печатали в прежней очереди (или флаг выключали) — заказ догоняет её. Перепечатка идёт второй раз сама, её не подгоняем. */
async function catchUp(orders: PrintOrderStore, row: PrintOrderRow, at: PrintStatus): Promise<PrintOrderRow> {
  const goal = GOAL[at];
  let o = row;
  while (goal && o.reprints === 0 && !goal.includes(o.status)) {
    const move = NEXT[o.status];
    const r = move && (await orders.move({ id: o.id, move, side: "us", key: `old-queue:${move}`, actor: OLD_QUEUE, tracking: move === "send" ? "прежняя очередь" : null }));
    if (!r?.ok || r.repeated) return o;
    o = r.order;
  }
  return o;
}

/** Файл для типографии: собран — записываем в заказ вместе со страницами. Книга длиннее пакета — отметка для нас, центр не доплачивает. */
async function withFile(orders: PrintOrderStore, o: PrintOrderRow): Promise<PrintOrderRow> {
  const files = printFiles();
  if (!files || !o.family_id || o.file_id || !cancellable(o.status)) return o;
  const f = await files.request(o.family_id, o.kind);
  if (f.status !== "ready" || !f.pages) return o;
  const limit = await packagePages();
  const { total, bw, color, photo } = f.pages;
  await orders.attachFile(o.id, { id: f.id, pages: total, bw, color, photo }, limit !== null && total > limit);
  return (await orders.get(o.id)) ?? o;
}

/** Партнёр известен — заказ уходит ему сам, как только есть файл: без страниц неизвестно, сколько печать стоит. Нет партнёра — ждёт у нас. */
async function assign(orders: PrintOrderStore, o: PrintOrderRow): Promise<void> {
  if (o.status !== "paid" || !o.file_id || o.assigned_at) return;
  const to = (await printPricing()?.assignees(o.id))?.[0];
  if (to) await orders.move({ id: o.id, move: "assign", side: "system", key: "assign", assign: { partnerId: to.partnerId, tariffId: to.tariffId, sum: to.sum, currency: to.currency, leadDays: to.leadDays } });
}

async function rowFor(orders: PrintOrderStore, p: TeamPrint): Promise<PrintOrderRow | null> {
  const familyId = await familyOf(p);
  if (!familyId && p.status === "new") return null; // книгу забрали или удалили до печати: печатать нечего, заявку отменят
  const { order } = await orders.create({ source: "center", orgPrintId: p.id, orgRef: p.org_id, familyId, country: await countryOf(p.org_id), kind: "standard", copies: p.copies });
  return order;
}

/** Одна заявка: заказ есть, стоит там же, где она, и с файлом. */
async function bring(orders: PrintOrderStore, p: TeamPrint, was: PrintOrderRow | undefined, file: boolean): Promise<void> {
  let o = was ?? (await rowFor(orders, p));
  if (!o) return;
  o = await catchUp(orders, o, p.status);
  if (file && p.status === "new") await assign(orders, await withFile(orders, o));
}

/** Заявка только что создана — сразу в общую очередь. Не вышло — заявка на месте, очередь подберёт её при следующем взгляде. */
export async function queueCenterPrint(id: string): Promise<void> {
  const orders = centerOrders();
  if (!orders) return;
  try {
    const p = await requireCareStore().teamPrint(id);
    if (p) await bring(orders, p, undefined, true);
  } catch (e) {
    say("новая заявка", e);
  }
}

/** Заявку отменили (центр или мы) — единицы уже вернулись, закрываем и заказ. Партнёр увидит «Отменён». */
export async function closeCenterPrint(id: string, by: "center" | "us", actor: string | null = null): Promise<void> {
  try {
    const orders = centerOrders();
    const o = await orders?.byOrgPrint(id);
    if (o && cancellable(o.status)) await orders!.move({ id: o.id, move: "cancel", side: by === "us" ? "us" : "system", key: "org-cancel", actor, reason: by === "us" ? "Заявку центра отменила команда" : "Центр отменил заявку" });
  } catch (e) {
    say("отмена", e);
  }
}

/** За один взгляд собираем файл не больше чем у стольких заказов: проверка книги небыстрая, а страница не должна ждать. */
const FILES_AT_ONCE = 3;
const LIMIT = 500;

/**
 * Свести заявки центров и общую очередь: прежние заявки появляются в ней, собранный файл попадает в заказ, заказ уходит партнёру, отменённое
 * закрывается. Зовут очередь печати в админке и задание сроков. Ошибка одной заявки другим не мешает.
 */
export async function syncCenterPrints(): Promise<void> {
  const orders = centerOrders();
  if (!orders) return;
  try {
    const care = requireCareStore();
    const [rows, ...open] = await Promise.all([orders.list({ source: "center", statuses: OPEN, limit: LIMIT }), ...(["new", "printing", "sent"] as const).map((s) => care.teamPrints(s, LIMIT))]);
    const byPrint = new Map(rows.map((o) => [o.org_print_id, o]));
    let files = FILES_AT_ONCE;
    for (const p of open.flat()) {
      const o = byPrint.get(p.id);
      byPrint.delete(p.id);
      const file = p.status === "new" && !p.bookGone && (!o || cancellable(o.status)) && (Boolean(o?.file_id) || files-- > 0);
      await bring(orders, p, o, file).catch((e: unknown) => say("заявка", e));
    }
    // остались заказы, чья заявка уже закончена: её отменили или вручили без заказа
    for (const [id, o] of byPrint) {
      if (!id) continue;
      const p = await care.teamPrint(id);
      if (!p || p.status === "cancelled") await closeCenterPrint(id, "us", OLD_QUEUE);
      else if (p.status === "handed") await catchUp(orders, o, "handed").catch((e: unknown) => say("заказ", e));
    }
  } catch (e) {
    say("сверка", e);
  }
}

/** Незаконченные заказы этих заявок: заявка → заказ. Пусто — флаг выключен. */
export async function ordersOfPrints(ids: readonly string[]): Promise<Map<string, PrintOrderRow>> {
  const orders = ids.length ? centerOrders() : null;
  const want = new Set(ids);
  const rows = orders ? await orders.list({ source: "center", statuses: OPEN, limit: LIMIT }) : [];
  return new Map(rows.filter((o) => o.org_print_id && want.has(o.org_print_id)).map((o) => [o.org_print_id!, o]));
}

/** Заказы печати семей: заказ оплаты → заказ печати. Нет в списке — печать оплачена до общей очереди, её ведёт прежняя страница. */
export async function ordersOfFamilies(orderIds: readonly string[]): Promise<Map<string, PrintOrderRow>> {
  const orders = orderIds.length ? centerOrders() : null;
  const rows = orders ? await Promise.all(orderIds.map((id) => orders.byOrder(id))) : [];
  return new Map(rows.flatMap((o) => (o?.order_id ? [[o.order_id, o] as const] : [])));
}
