// #630 (б): таймлайн кнопки «Дальше, не ждать» на экране ожидания.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scheduleSkip, SKIP_AFTER_MS } from "./wait-skip";

describe("#630 (б) «Дальше, не ждать» — только через ≈ 10 с ожидания", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  /** Экран ожидания открылся в 0 мс: что видно в каждый момент */
  function screen() {
    let shown = false;
    const close = scheduleSkip(() => (shown = true));
    return { shown: () => shown, close };
  }

  it("0 с — индикатор; 9,9 с — индикатор; 10 с — кнопка; дальше кнопка остаётся", () => {
    expect(SKIP_AFTER_MS).toBe(10_000);
    const s = screen();
    expect(s.shown()).toBe(false);
    vi.advanceTimersByTime(1_800); // обычная расшифровка уже готова — кнопки рассказчик не видел
    expect(s.shown()).toBe(false);
    vi.advanceTimersByTime(8_100); // 9,9 с: ручка answer (ждёт до 8 с) уже ответила «не готово», идёт повтор
    expect(s.shown()).toBe(false);
    vi.advanceTimersByTime(100); // 10 с
    expect(s.shown()).toBe(true);
    vi.advanceTimersByTime(40_000);
    expect(s.shown()).toBe(true);
  });

  it("следующий вопрос пришёл раньше 10 с — кнопка не появляется и таймер снят", () => {
    const s = screen();
    vi.advanceTimersByTime(4_000);
    s.close(); // экран ожидания закрылся
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(s.shown()).toBe(false);
  });

  it("каждый новый ответ — новый отсчёт от нуля", () => {
    const first = screen();
    vi.advanceTimersByTime(7_000);
    first.close();
    const second = screen(); // второй ответ: экран ожидания открылся заново
    vi.advanceTimersByTime(7_000); // 14 с от первого, 7 с от второго
    expect(second.shown()).toBe(false);
    vi.advanceTimersByTime(3_000);
    expect(second.shown()).toBe(true);
  });
});
