// #630, вариант (б) — решение Данила 03.12 (флаг question_voice): на экране ожидания после ответа кнопка «Дальше, не ждать»
// появляется только через ≈ 10 с, до этого — индикатор. С флагом расшифровку ждёт сервер (ручка answer — до 8 с), и
// нажатие срабатывает лишь после текущего запроса: кнопка, которая «не нажимается» до 8 с, хуже, чем её отсутствие.
// Обычно расшифровка готова за 1,2–1,8 с — кнопка нужна, только когда она зависла.
// Без флага кнопка видна сразу, как раньше (там экран спрашивает сервер каждые 2,5 с и нажатие срабатывает быстро).

/** Сколько экран ожидания показывает только индикатор (с флагом question_voice) */
export const SKIP_AFTER_MS = 10_000;

/** Видна ли кнопка в момент, когда экран ожидания открылся */
export const skipShownAtStart = (voice: boolean) => !voice;

type Timers = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const real: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };

/**
 * С флагом — показать кнопку через SKIP_AFTER_MS от открытия экрана ожидания. Возвращает отмену: экран ожидания
 * закрылся раньше (пришёл следующий вопрос) — кнопка так и не появится. Без флага ничего не планирует.
 */
export function scheduleSkip(voice: boolean, show: () => void, afterMs = SKIP_AFTER_MS, timers: Timers = real): () => void {
  if (!voice) return () => {};
  const id = timers.set(show, afterMs);
  return () => timers.clear(id);
}
