// П7 (промпт §1.3, docs/v3/PRINT.md §6): о каких сроках предупреждаем. Чистый модуль. Срок — часть ключа предупреждения: партнёр сменился или
// книгу перепечатывают — срок новый, и о нём можно предупредить ещё раз; тот же срок — никогда.
import { addWorkHours, PRINT_TERMS } from "../flow";
import type { PrintOrderStatus } from "../types";
import type { DueOrder, WarnKind } from "./store";

const DAY = 86_400_000;
/** Книга ещё не ушла — обещанный день к ней относится */
const BEFORE_SENT: readonly PrintOrderStatus[] = ["accepted", "file_ok", "file_problem", "printing", "ready", "defect"];
export const DUE_STATUSES: readonly PrintOrderStatus[] = ["new", ...BEFORE_SENT];

export interface Overdue {
  kind: WarnKind;
  dueAt: string;
}

export function overdue(o: DueOrder, now: Date): Overdue[] {
  const out: Overdue[] = [];
  const add = (kind: WarnKind, at: Date) => {
    if (at.getTime() < now.getTime()) out.push({ kind, dueAt: at.toISOString() });
  };
  if (o.status === "new" && o.assignedAt) add("not_accepted", addWorkHours(new Date(o.assignedAt), PRINT_TERMS.acceptWorkHours));
  if (o.dueAt && BEFORE_SENT.includes(o.status)) add("late", new Date(o.dueAt));
  if (o.status === "ready" && o.readyAt) add("no_tracking", new Date(Date.parse(o.readyAt) + PRINT_TERMS.trackingDays * DAY));
  return out;
}
