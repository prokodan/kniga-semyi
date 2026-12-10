// А2д (#1006): что кабинет показывает про архив — «Собираем (N%)», «не получилось» или ничего. Чистая функция: без окружения.
// Раньше при сбое кабинет показывал «Собираем архив» без конца; теперь — явное «не получилось» с тёплым текстом.
import type { ExportState } from "@/lib/db/cabinet/sql";
import { EXPORT_STALE_MS, type ExportProgress } from "./export-chunked";

export type ExportView =
  | { kind: "idle" }
  | { kind: "pending"; pct: number | null; done: number | null; total: number | null }
  | { kind: "failed"; reason: "too_big" | "failed" | "stalled" };

/**
 * state — метки из базы, progress — манифест прогона по частям (null — нет: маленький архив одним шагом или ещё не начали),
 * now — мс. Готовый архив (readyAt) — не «в работе»: ссылку показывает exportLink.
 */
export function exportView(state: ExportState | null, progress: ExportProgress | null, now: number): ExportView {
  if (!state?.requestedAt || state.readyAt) return { kind: "idle" };
  if (state.failedAt) return { kind: "failed", reason: state.failedReason ?? "failed" };
  if (progress?.fresh) return { kind: "pending", pct: progress.pct, done: progress.done, total: progress.total };
  // ни манифеста, ни результата слишком долго — прогон брошен (убили функцию, задание упало мимо наших рук): не «Собираем» без конца
  if (now - Date.parse(state.requestedAt) > EXPORT_STALE_MS) return { kind: "failed", reason: "stalled" };
  return { kind: "pending", pct: null, done: null, total: null };
}

export const EXPORT_FAILED_TEXT: Record<"too_big" | "failed" | "stalled", string> = {
  too_big:
    "Ваша книга очень большая — столько записей и файлов в один архив через сайт не помещается. Ничего не потеряно, все рассказы на месте. Мы написали вам на почту: ответьте на письмо — соберём архив вручную.",
  failed: "Архив не собрался — сбой на нашей стороне. Ничего не потеряно, все рассказы на месте. Нажмите «Собрать архив» ещё раз; если снова не выйдет — напишите нам.",
  stalled: "Архив не собрался: сборка прервалась. Ничего не потеряно, все рассказы на месте. Нажмите «Собрать архив» ещё раз; если снова не выйдет — напишите нам.",
};
