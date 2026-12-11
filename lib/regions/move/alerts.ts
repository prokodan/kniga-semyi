// А6-2 (#1116, ADR 0001 §4.1): тревоги бота по переездам семей — только числа (без семей, без id). Чистый модуль.
//  · failed за сутки — переезд не получился (книга осталась на месте, запись открыта);
//  · неудачный откат (#1114 п. 6) за неделю — книга работает в новом регионе, нужен ручной разбор (критично);
//  · уничтожение старой копии опоздало больше чем на 48 ч (старая копия живёт дольше обещанных 14 дней);
//  · шаг после точки фиксации повторяется больше суток (POST_SWITCH_RETRY_MS — раз в 6 ч, значит ≥ 4 неудачи подряд).
import type { MoveRow } from "@/lib/db/move/store";

export const MOVE_ALERT_WINDOWS = {
  failedMs: 24 * 3600_000,
  rollbackFailedMs: 7 * 24 * 3600_000,
  purgeLateMs: 48 * 3600_000,
  postSwitchStuckMs: 24 * 3600_000,
} as const;

export interface MoveAlertStats {
  failed: number;
  rollbackFailed: number;
  purgeLate: number;
  postSwitchStuck: number;
}

type Row = Pick<MoveRow, "state" | "step" | "reason" | "rollback" | "purgeAfter" | "updatedAt" | "finishedAt">;

export function moveAlertStats(rows: readonly Row[], now: number): MoveAlertStats {
  const out: MoveAlertStats = { failed: 0, rollbackFailed: 0, purgeLate: 0, postSwitchStuck: 0 };
  const W = MOVE_ALERT_WINDOWS;
  for (const r of rows) {
    const at = Date.parse(r.finishedAt ?? r.updatedAt);
    if (r.state === "failed") {
      if (r.reason?.startsWith("rollback:")) {
        if (now - at <= W.rollbackFailedMs) out.rollbackFailed++;
      } else if (now - at <= W.failedMs) out.failed++;
      continue;
    }
    if (r.state === "old_readonly" && r.purgeAfter && now - Date.parse(r.purgeAfter) > W.purgeLateMs) out.purgeLate++;
    if ((r.state === "switched" || r.state === "old_readonly") && r.step !== "wait_purge" && now - Date.parse(r.updatedAt) > W.postSwitchStuckMs) out.postSwitchStuck++;
  }
  return out;
}
