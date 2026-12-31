import "server-only";
// П3 (#2163): очередь печати всех партнёров — вкладки со счётом, «Просрочены», фильтр по партнёру и поиск по номеру.
import { PRINT_TABS, type PrintTab } from "../flow";
import type { PrintOrderRow, PrintOrderStore } from "../orders";
import { DUE_STATUSES, lateBy } from "./overdue";

export type QueueTab = PrintTab | "late";
export const QUEUE_TABS: readonly QueueTab[] = ["late", ...(Object.keys(PRINT_TABS) as PrintTab[])];
export const QUEUE_PAGE = 30;
/** Непринятых и просроченных больше не бывает; больше — покажем первые, самые старые. */
const LATE_LIMIT = 500;

/** Просрочены: не приняли за 24 рабочих часа или не отправили к обещанному дню. Самые давние первыми. */
export async function lateOrders(store: PrintOrderStore, partnerId: string | undefined, now: Date): Promise<PrintOrderRow[]> {
  const f = partnerId ? { partnerId } : {};
  const [fresh, due] = await Promise.all([
    store.list({ ...f, statuses: ["new"], limit: LATE_LIMIT }),
    store.list({ ...f, statuses: DUE_STATUSES, dueBefore: now.toISOString(), limit: LATE_LIMIT }),
  ]);
  const at = (o: PrintOrderRow) => Date.parse((o.status === "new" ? o.assigned_at : o.due_at) ?? o.created_at);
  return [...fresh, ...due].filter((o) => lateBy(o, now)).sort((a, b) => at(a) - at(b));
}

export interface Queue {
  tab: QueueTab;
  counts: Readonly<Record<QueueTab, number>>;
  rows: PrintOrderRow[];
  page: number;
  more: boolean;
}

export async function readQueue(store: PrintOrderStore, o: { tab: QueueTab | null; partnerId?: string; page: number; now?: Date }): Promise<Queue> {
  const now = o.now ?? new Date();
  const f = o.partnerId ? { partnerId: o.partnerId } : {};
  const tabs = Object.keys(PRINT_TABS) as PrintTab[];
  const [late, ...counted] = await Promise.all([lateOrders(store, o.partnerId, now), ...tabs.map((t) => store.count({ ...f, statuses: PRINT_TABS[t] }))]);
  const counts = Object.fromEntries([["late", late.length], ...tabs.map((t, i) => [t, counted[i] ?? 0])]) as Record<QueueTab, number>;
  // без выбора — туда, где ждут нас: просрочки, проблемы, потом новые
  const tab = o.tab ?? (counts.late ? "late" : counts.problems ? "problems" : (tabs.find((t) => counts[t]) ?? "new"));
  const offset = (o.page - 1) * QUEUE_PAGE;
  const rows = tab === "late" ? late.slice(offset, offset + QUEUE_PAGE + 1) : await store.list({ ...f, statuses: PRINT_TABS[tab], limit: QUEUE_PAGE + 1, offset });
  return { tab, counts, rows: rows.slice(0, QUEUE_PAGE), page: o.page, more: rows.length > QUEUE_PAGE };
}

export async function findOrder(store: PrintOrderStore, number: number): Promise<PrintOrderRow | null> {
  return (await store.list({ number, limit: 1 }))[0] ?? null;
}
