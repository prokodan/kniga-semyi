// Р2б: признак «есть живая запись» — снимает только тот экран записи, который его поставил.
import { afterEach, describe, expect, it, vi } from "vitest";
import { hasLiveTake, onLiveTake, setLiveTake } from "./live-take";

const a = Symbol("a");
const b = Symbol("b");
afterEach(() => {
  setLiveTake(a, false);
  setLiveTake(b, false);
});

describe("живая запись", () => {
  it("ставится, снимается и сообщает подписчикам один раз на смену", () => {
    const f = vi.fn();
    const off = onLiveTake(f);
    setLiveTake(a, true);
    setLiveTake(a, true);
    expect(hasLiveTake()).toBe(true);
    expect(f).toHaveBeenCalledTimes(1);
    setLiveTake(a, false);
    expect(hasLiveTake()).toBe(false);
    off();
    setLiveTake(a, true);
    expect(f).toHaveBeenCalledTimes(2);
  });
  it("старый экран записи ушёл после появления нового — запись нового остаётся живой", () => {
    setLiveTake(a, true);
    setLiveTake(b, true);
    setLiveTake(a, false);
    expect(hasLiveTake()).toBe(true);
    setLiveTake(b, false);
    expect(hasLiveTake()).toBe(false);
  });
});
