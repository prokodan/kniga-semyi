// А5-1 / А6-1: мост кнопки «Перевезти семью» к сервису переезда — сервис подключён, подписи состояний на русском.
import { describe, expect, it } from "vitest";
import { MOVE_STATES } from "./move/types";
import { MOVE_STATE_RU, MOVE_UNAVAILABLE, moveFamilyService, moveStatusLine, moveView } from "./move-bridge";

describe("мост переезда", () => {
  it("сервис подключён (А6-1); без сервиса — понятный статус «недоступно»", () => {
    expect(moveFamilyService()).not.toBeNull();
    expect(moveStatusLine(false, null)).toBe(MOVE_UNAVAILABLE);
  });
  it("у каждого состояния есть подпись", () => {
    for (const s of MOVE_STATES) expect(MOVE_STATE_RU[s], s).toBeTruthy();
  });
  it("статус переезда — шаг по-русски и код ошибки без данных семьи", () => {
    expect(moveStatusLine(true, null)).toBe("Переездов не было.");
    expect(moveStatusLine(true, { moveId: "m", from: "eu", to: "kz1", state: "copying", updatedAt: "2026-12-12T08:00:00Z" })).toBe(`Переезд eu → kz1: ${MOVE_STATE_RU.copying}`);
    const failed = moveView({
      id: "0123abcd",
      state: "failed",
      step: "done",
      from: "eu",
      to: "kz1",
      rollback: false,
      reason: "verify:stories",
      message: "…",
      canRollback: false,
      review: false,
      purgeAfter: null,
      createdAt: "2026-12-12T08:00:00Z",
      updatedAt: "2026-12-12T08:10:00Z",
      finishedAt: "2026-12-12T08:10:00Z",
    });
    expect(moveStatusLine(true, failed)).toContain("остановлен: verify:stories");
  });
});
