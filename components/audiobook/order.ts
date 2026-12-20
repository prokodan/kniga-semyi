// А3 (флаг audiobook_v1, #1552): порядок дорожек и что из них показывать — чистые функции (тесты без сервера).
import type { AudiobookStatus, AudiobookTrack } from "@/lib/audiobook/types";

type Row = { track: AudiobookTrack; lang: string; status: AudiobookStatus };

/**
 * Оплаченная строка (экрану «ждёт оплаты» не показываем: это корзина, а не аудиокнига). П1 (#1603): строка после возврата
 * денег (failed · refunded) — тоже нет: возврат снимает доступ (плеер, скачивание, страница родных, плитка на главной).
 */
export const purchased = (r: Pick<Row, "status"> & { error?: string | null }) => r.status !== "awaiting_payment" && !(r.status === "failed" && r.error === "refunded");

/** B первой (голос рассказчика — главное), потом A по порядку языков книги, языки вне книги — в конце по коду. */
export function orderTracks<T extends Row>(rows: readonly T[], bookLangs: readonly string[]): T[] {
  const rank = (l: string) => {
    const i = bookLangs.indexOf(l);
    return i < 0 ? bookLangs.length : i;
  };
  return [...rows].sort((a, b) => (a.track === b.track ? rank(a.lang) - rank(b.lang) || a.lang.localeCompare(b.lang) : a.track === "B" ? -1 : 1));
}

/** Идёт ли сборка (экран опрашивает статус, пока хоть одна дорожка в очереди или собирается). */
export const building = (r: Pick<Row, "status">) => r.status === "queued" || r.status === "building";

/** Что ждёт семью: A ждёт проверки. */
export const awaitingConfirm = (r: Pick<Row, "track" | "status">) => r.track === "A" && r.status === "awaiting_confirm";

/**
 * Вид плитки на главной семьи: готово (есть что слушать) → проверка → собирается. Нет оплаченных — плитки нет.
 * Ф1 (#1620): новая версия собирается, а прежняя слушается — тоже «готово».
 */
export function hubState(rows: readonly (Pick<Row, "track" | "status"> & { error?: string | null; listen?: { previous: boolean } })[]): "ready" | "confirm" | "wait" | null {
  const paid = rows.filter(purchased);
  if (!paid.length) return null;
  if (paid.some((r) => r.status === "ready" || r.listen?.previous)) return "ready";
  if (paid.some(awaitingConfirm)) return "confirm";
  return "wait";
}
