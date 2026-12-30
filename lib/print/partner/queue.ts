// П2 (docs/v3/PRINT.md §5–§6): список заказов типографии — вкладки, поиск, срок. Чистый модуль: читает адрес страницы и считает, что просрочено.
import { addWorkHours, PRINT_TABS, PRINT_TERMS, type PrintTab } from "../flow";
import type { PartnerOrder, PrintOrderEvent, PrintOrderFilter } from "../orders";

export const TABS = Object.keys(PRINT_TABS) as PrintTab[];
export const DUE_FILTERS = ["late", "soon", "week"] as const;
export type DueFilter = (typeof DUE_FILTERS)[number];
/** Срок печати есть только у принятых: в «Новых», «Готовых» и «Отправленных» фильтровать по нему нечего. */
export const DUE_TABS: readonly PrintTab[] = ["work", "problems"];
export const PAGE_SIZE = 30;

export interface QueueQuery {
  tab: PrintTab;
  /** Ищем по номеру — во всех вкладках сразу */
  number: number | null;
  /** Набрали не число: говорим об этом, а не показываем пустоту */
  badNumber: boolean;
  due: DueFilter | null;
  page: number;
}

type Raw = Partial<Record<string, string | string[]>>;
const one = (v: string | string[] | undefined): string => (Array.isArray(v) ? (v[0] ?? "") : (v ?? "")).trim();

export function readQueue(raw: Raw): QueueQuery {
  const tab = TABS.find((t) => t === one(raw.tab)) ?? "new";
  const typed = one(raw.n).replace(/^(№|#|no\.?)\s*/i, "").replace(/[\s\u00a0]/g, "");
  const number = /^\d{1,9}$/.test(typed) ? Number(typed) : null;
  const page = Math.min(1_000, Math.max(1, Number.parseInt(one(raw.p), 10) || 1));
  const due = DUE_TABS.includes(tab) ? (DUE_FILTERS.find((d) => d === one(raw.due)) ?? null) : null;
  return { tab, number, badNumber: typed !== "" && number === null, due, page };
}

const DAY = 86_400_000;
const ZONE = 5 * 3_600_000; // Алматы, UTC+5 круглый год
const endOfDay = (now: Date, plus: number): Date => new Date((Math.floor((now.getTime() + ZONE) / DAY) + 1 + plus) * DAY - ZONE - 1);

/** Срок фильтра: просрочены; сегодня и завтра; ближайшие 7 дней. */
export function dueBefore(f: DueFilter, now: Date): string {
  return (f === "late" ? now : endOfDay(now, f === "soon" ? 1 : 6)).toISOString();
}

export function queueFilter(q: QueueQuery, partnerId: string, now: Date): PrintOrderFilter & { partnerId: string } {
  if (q.number !== null) return { partnerId, number: q.number };
  return { partnerId, statuses: PRINT_TABS[q.tab], ...(q.due ? { dueBefore: dueBefore(q.due, now) } : {}) };
}

export interface Deadline {
  /** Что сделать к сроку: принять, напечатать, отправить */
  what: "accept" | "print" | "send";
  at: string;
  late: boolean;
}

/** Ближайший срок заказа; null — ждать от типографии нечего. */
export function deadlineOf(o: Pick<PartnerOrder, "status" | "assignedAt" | "dueAt" | "readyAt">, now: Date): Deadline | null {
  const at = (what: Deadline["what"], iso: string | null): Deadline | null => (iso ? { what, at: iso, late: Date.parse(iso) < now.getTime() } : null);
  switch (o.status) {
    case "new":
      return at("accept", o.assignedAt && addWorkHours(new Date(o.assignedAt), PRINT_TERMS.acceptWorkHours).toISOString());
    case "accepted":
    case "file_ok":
    case "file_problem":
    case "printing":
    case "defect":
      return at("print", o.dueAt);
    case "ready":
      return at("send", o.readyAt && new Date(Date.parse(o.readyAt) + PRINT_TERMS.trackingDays * DAY).toISOString());
    default:
      return null;
  }
}

/** Просроченные сверху, дальше — порядок хранилища. */
export function lateFirst(orders: readonly PartnerOrder[], now: Date): PartnerOrder[] {
  const late = (o: PartnerOrder) => (deadlineOf(o, now)?.late ? 0 : 1);
  return [...orders].sort((a, b) => late(a) - late(b));
}

export interface HistoryLine {
  action: string;
  to: PrintOrderEvent["to"];
  who: "you" | "us";
  reason: string | null;
  at: string;
}

/** Наши причины партнёр видит только там, где они про его работу: почему отмечен брак или вопрос к файлу. Остальное — внутреннее. */
const OUR_REASONS: ReadonlySet<string> = new Set(["defect", "file_problem"]);

/** История для типографии: только с тех пор, как заказ у неё. Имён наших людей, семьи и прежнего партнёра нет. */
export function historyFor(events: readonly PrintOrderEvent[], partnerId: string): HistoryLine[] {
  return events
    .filter((e) => e.partnerId === partnerId && e.action !== "create")
    .map((e) => ({
      action: e.action,
      to: e.to,
      who: e.side === "partner" ? ("you" as const) : ("us" as const),
      reason: e.side === "partner" || OUR_REASONS.has(e.action) ? e.reason : null,
      at: e.at,
    }));
}
