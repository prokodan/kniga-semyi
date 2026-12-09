// #630, вариант (б) — решение Данила 03.12: на экране ожидания после ответа кнопка «Дальше, не ждать» появляется только
// через ≈ 10 с, до этого — индикатор. Расшифровку ждёт сервер (ручка answer — до 8 с), и нажатие срабатывает лишь после
// текущего запроса: кнопка, которая «не нажимается» до 8 с, хуже, чем её отсутствие. Обычно расшифровка готова за
// 1,2–1,8 с — кнопка нужна, только когда она зависла. Чат 2C-7: флага question_voice нет — так у всех.

/** Сколько экран ожидания показывает только индикатор */
export const SKIP_AFTER_MS = 10_000;

type Timers = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const real: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };

/**
 * Показать кнопку через SKIP_AFTER_MS от открытия экрана ожидания. Возвращает отмену: экран ожидания закрылся раньше
 * (пришёл следующий вопрос) — кнопка так и не появится.
 */
export function scheduleSkip(show: () => void, afterMs = SKIP_AFTER_MS, timers: Timers = real): () => void {
  const id = timers.set(show, afterMs);
  return () => timers.clear(id);
}
