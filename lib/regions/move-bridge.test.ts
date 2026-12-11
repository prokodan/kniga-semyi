// А5-1: «Перевезти семью» — пока сервиса переезда (А6-1) нет, статус «недоступно»; подписи шагов на русском.
import { describe, expect, it } from "vitest";
import { MOVE_STATE_RU, MOVE_UNAVAILABLE, moveFamilyService, moveStatusLine } from "./move-bridge";

describe("мост переезда", () => {
  it("сервиса нет — понятный статус «недоступно»", () => {
    expect(moveFamilyService()).toBeNull();
    expect(moveStatusLine(false, null)).toBe(MOVE_UNAVAILABLE);
  });
  it("статус переезда — шаг по-русски и код ошибки без данных семьи", () => {
    expect(moveStatusLine(true, null)).toBe("Переездов не было.");
    expect(moveStatusLine(true, { moveId: "m", from: "eu", to: "kz1", state: "copying", updatedAt: "2026-12-12T08:00:00Z" })).toBe(`Переезд eu → kz1: ${MOVE_STATE_RU.copying}`);
    expect(moveStatusLine(true, { moveId: "m", from: "eu", to: "kz1", state: "aborted", updatedAt: "x", error: "verify_mismatch" })).toContain("остановлен: verify_mismatch");
  });
});
