import { describe, expect, it, vi } from "vitest";
import { createLeaveOnce } from "./leave-once";

describe("#965: «ушли» со страницы записи — один сигнал за уход", () => {
  it("закрытие вкладки: hidden и следом pagehide — отправлено один раз", () => {
    const send = vi.fn();
    const l = createLeaveOnce(send);
    l.leave(); // visibilitychange: hidden
    l.leave(); // pagehide
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("порядок обратный (pagehide, потом hidden) — тоже один раз", () => {
    const send = vi.fn();
    const l = createLeaveOnce(send);
    l.leave();
    l.leave();
    l.leave();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("ушли в другое приложение, вернулись (visible), ушли снова — два сигнала: флаг сброшен возвращением", () => {
    const send = vi.fn();
    const l = createLeaveOnce(send);
    l.leave();
    l.back();
    l.leave();
    l.leave();
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("возвращение без ухода ничего не шлёт", () => {
    const send = vi.fn();
    const l = createLeaveOnce(send);
    l.back();
    expect(send).not.toHaveBeenCalled();
  });
});
