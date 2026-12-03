// #677 D (флаг long_record): запись до 20 минут. Чистые правила экрана — без React, для тестов.
// Телефон пишет файл-часть каждые 5 минут и сразу грузит её; до 5:00 экран выглядит как обычная запись с пределом 5:00,
// после — предел становится 20:00. Без флага ничего из этого не включается: один файл, предел 5:00.

/** Предел обычной записи, секунд */
export const SHORT_MAX_SEC = 300;
/** Предел длинной записи, секунд (= LONG_MAX_SEC в lib/pipeline/parts.ts) */
export const LONG_MAX_SEC = 20 * 60;
/** Длина файла-части, секунд (= PART_SEC в lib/pipeline/parts.ts) */
export const PART_SEC = 300;

export interface RecorderLimits {
  /** Запись останавливается сама */
  maxSec: number;
  /** С этой секунды таймер показывает полный предел и подсказку «можете продолжать»; нет — обычная запись */
  softSec?: number;
  /** Каждые столько секунд — новый файл-часть; нет — один файл */
  partSec?: number;
}

/** Пределы записи рассказа: с флагом long_record — 20 минут частями по 5, без — как раньше (5:00, один файл). */
export function recorderLimits(long: boolean): RecorderLimits {
  return long ? { maxSec: LONG_MAX_SEC, softSec: PART_SEC, partSec: PART_SEC } : { maxSec: SHORT_MAX_SEC };
}

/** Что показывает таймер: `extended` — перешли за мягкий предел (цвет, подсказка), `limitSec` — предел рядом с временем. */
export function timerView(elapsedSec: number, limits: RecorderLimits): { extended: boolean; limitSec: number } {
  const soft = limits.softSec != null && limits.softSec < limits.maxSec ? limits.softSec : null;
  const extended = soft != null && elapsedSec >= soft;
  return { extended, limitSec: soft != null && !extended ? soft : limits.maxSec };
}

/** Пора закрыть файл-часть номер `partIndex` (с нуля) и начать следующую. На самом пределе записи — нет: там остановка. */
export function partDue(elapsedSec: number, partIndex: number, limits: RecorderLimits): boolean {
  if (!limits.partSec || limits.partSec <= 0) return false;
  return elapsedSec < limits.maxSec && elapsedSec >= (partIndex + 1) * limits.partSec;
}

/** Длительности частей: у последней — остаток от общей длины записи. */
export function lastPartSec(totalSec: number, earlier: readonly number[]): number {
  return Math.max(0, Math.round((totalSec - earlier.reduce((a, b) => a + b, 0)) * 10) / 10);
}
