// #816 (флаг send_on_done): «Готово» само отправляет рассказ. Сначала 10 секунд «Отправляем… Отменить», потом отправка.
// Здесь — правила без экрана: что уходит само и сколько осталось; экран отсчёта — AutoSend.tsx.
import type { Take } from "./useRecorder";

/** Сколько ждём перед отправкой */
export const AUTO_SEND_SEC = 10;
/** Короче — скорее случайное касание: сама запись не уходит, решает человек (как VOICE_MIN_SEC у голосов родных) */
export const AUTO_SEND_MIN_SEC = 5;

/**
 * Само уходит только то, что человек записал и закончил сам кнопкой «Готово». Запись оборвалась (звонок, погас экран), упёрлась
 * в предел, нашлась после закрытой вкладки или выбрана файлом — прежняя карточка «Прослушайте перед отправкой».
 */
export function autoSendable(take: Take | null): boolean {
  return Boolean(take && take.source === "mic" && take.stoppedBy === "user" && !take.restored && take.durationSec >= AUTO_SEND_MIN_SEC);
}

/** Секунд до отправки — от срока, а не от тиков: телефон уснул или вкладка была в фоне, счёт не растягивается. */
export function secondsLeft(dueMs: number, nowMs: number): number {
  return Math.min(AUTO_SEND_SEC, Math.max(0, Math.ceil((dueMs - nowMs) / 1000)));
}
