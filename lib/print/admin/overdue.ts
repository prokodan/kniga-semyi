// П3 (#2163): что просрочено. Два срока: партнёр не принял заказ за 24 рабочих часа и книга не отправлена к обещанному дню (due_at).
import { addWorkHours, PRINT_TERMS } from "../flow";
import type { PrintOrderRow } from "../orders";
import type { PrintOrderStatus } from "../types";

/** Книга ещё не ушла: срок из due_at к ним относится. */
export const DUE_STATUSES = ["accepted", "file_ok", "file_problem", "printing", "ready", "defect"] as const satisfies readonly PrintOrderStatus[];

type Row = Pick<PrintOrderRow, "status" | "due_at" | "assigned_at">;

/** До какого момента ждём следующего шага. null — срока нет: заказ у нас, отправлен или закрыт. */
export function deadline(o: Row): Date | null {
  if (o.status === "new") return o.assigned_at ? addWorkHours(new Date(o.assigned_at), PRINT_TERMS.acceptWorkHours) : null;
  return o.due_at && (DUE_STATUSES as readonly string[]).includes(o.status) ? new Date(o.due_at) : null;
}
export function lateBy(o: Row, now: Date): "accept" | "due" | null {
  const at = deadline(o);
  if (!at || at.getTime() >= now.getTime()) return null;
  return o.status === "new" ? "accept" : "due";
}
