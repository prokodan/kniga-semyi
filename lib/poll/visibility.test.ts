import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onceVisible, tabHidden } from "./visibility";

// А1г № 6: в фоновой вкладке запросов нет; вернулись — опрос сразу, один раз. Минимальный document без jsdom.
let hidden = false;
const listeners = new Set<() => void>();
const fakeDocument = {
  get hidden() {
    return hidden;
  },
  addEventListener: (_: string, fn: () => void) => void listeners.add(fn),
  removeEventListener: (_: string, fn: () => void) => void listeners.delete(fn),
};
function setHidden(v: boolean) {
  hidden = v;
  for (const fn of [...listeners]) fn();
}

describe("опрос и фоновая вкладка", () => {
  beforeEach(() => {
    hidden = false;
    listeners.clear();
    vi.stubGlobal("document", fakeDocument);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("tabHidden следует за document.hidden", () => {
    setHidden(true);
    expect(tabHidden()).toBe(true);
    setHidden(false);
    expect(tabHidden()).toBe(false);
  });

  it("onceVisible: пока вкладка в фоне — не вызывает; при возврате — один раз", () => {
    const fn = vi.fn();
    setHidden(true);
    onceVisible(fn);
    setHidden(true);
    expect(fn).not.toHaveBeenCalled();
    setHidden(false);
    setHidden(false);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("отписка снимает ожидание", () => {
    const fn = vi.fn();
    setHidden(true);
    const off = onceVisible(fn);
    off();
    setHidden(false);
    expect(fn).not.toHaveBeenCalled();
  });
});
