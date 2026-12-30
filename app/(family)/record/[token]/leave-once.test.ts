import { describe, expect, it, vi } from "vitest";
import { createLeaveOnce, leaveBody } from "./leave-once";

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

describe("П3 № 7: что сказать серверу при уходе", () => {
  it("обычный вопрос, за визит записан рассказ — называем рассказ; ничего не записали — молчим", () => {
    expect(leaveBody({ token: "t", onFollowup: false, answered: "s1" })).toEqual({ token: "t", storyId: "s1" });
    expect(leaveBody({ token: "t", onFollowup: false, answered: null })).toBeNull();
  });

  it("уточнение — как раньше: без рассказа, сервер знает его сам", () => {
    expect(leaveBody({ token: "t", onFollowup: true, answered: "s1" })).toEqual({ token: "t" });
    expect(leaveBody({ token: "t", onFollowup: true, answered: null })).toEqual({ token: "t" });
  });
});
