// П0 (docs/v3/PRINT.md §6): таблица переходов — без тупиков, и деньги можно вернуть только до «В печати».
import { describe, expect, it } from "vitest";
import { addWorkHours, canMove, cancellable, dueAt, MOVES, movesFor, NEXT_STEP, PRINT_MOVES, PRINT_TABS, stageOf } from "./flow";
import { familyState, PRINT_ORDER_STATUSES } from "./types";

describe("переходы заказа печати", () => {
  it("главный путь: одна кнопка за другой до «Доставлен»", () => {
    const path = ["accept", "file_ok", "start_print", "ready", "send", "deliver"] as const;
    let s: (typeof PRINT_ORDER_STATUSES)[number] = "new";
    for (const m of path) {
      expect(NEXT_STEP[s], s).toBe(m);
      expect(canMove(m, s, "partner"), m).toBe(true);
      s = MOVES[m].to;
    }
    expect(s).toBe("delivered");
  });

  it("из любого состояния, кроме отменённого, команда может что-то сделать", () => {
    for (const s of PRINT_ORDER_STATUSES) expect(movesFor(s, "us").length > 0, s).toBe(s !== "cancelled");
  });

  it("отмена — только пока не печатают, и только у нас; в печать заказ уходит одним переходом", () => {
    for (const s of ["printing", "ready", "sent", "delivered", "defect", "cancelled"] as const) expect(cancellable(s), s).toBe(false);
    for (const s of ["paid", "new", "accepted", "file_ok", "file_problem", "declined"] as const) expect(cancellable(s), s).toBe(true);
    for (const s of PRINT_ORDER_STATUSES) expect(canMove("cancel", s, "partner")).toBe(false);
    expect(PRINT_MOVES.filter((m) => stageOf(m) === "sent_to_print")).toEqual(["start_print"]);
    expect(PRINT_MOVES.filter((m) => MOVES[m].to === "printing")).toEqual(["start_print", "reprint"]);
  });

  it("передать другому можно до печати; партнёр не передаёт, не отдаёт и не отмечает брак у отправленной книги", () => {
    expect(canMove("handover", "file_ok", "us")).toBe(true);
    expect(canMove("handover", "printing", "us")).toBe(false);
    for (const s of PRINT_ORDER_STATUSES) for (const m of ["assign", "take", "handover", "file_fixed"] as const) expect(canMove(m, s, "partner")).toBe(false);
    expect(canMove("defect", "printing", "partner")).toBe(true);
    expect(canMove("defect", "delivered", "partner")).toBe(false);
    expect(canMove("defect", "delivered", "us")).toBe(true);
  });

  it("каждое состояние, кроме отменённого, лежит ровно в одной вкладке", () => {
    const all = Object.values(PRINT_TABS).flat();
    expect([...all].sort()).toEqual(PRINT_ORDER_STATUSES.filter((s) => s !== "cancelled").sort());
  });

  it("семья видит четыре слова и не видит чужих бед", () => {
    expect(PRINT_ORDER_STATUSES.map(familyState)).toEqual(["paid", "paid", "paid", "paid", "printing", "printing", "sent", "delivered", "paid", "paid", "printing", null]);
  });
});

describe("сроки", () => {
  // 2027-02-05 — пятница, 2027-02-08 — понедельник; праздников рядом нет
  it("24 рабочих часа: пятница 15:00 → понедельник 15:00 по Алматы", () => {
    expect(addWorkHours(new Date("2027-02-05T10:00:00Z"), 24).toISOString()).toBe("2027-02-08T10:00:00.000Z");
    expect(addWorkHours(new Date("2027-02-03T10:00:00Z"), 24).toISOString()).toBe("2027-02-04T10:00:00.000Z");
  });
  it("заказ в субботу: часы пойдут с понедельника", () => {
    expect(addWorkHours(new Date("2027-02-06T10:00:00Z"), 24).toISOString()).toBe("2027-02-08T19:00:00.000Z");
  });
  it("срок печати — конец последнего рабочего дня, день принятия не в счёт", () => {
    expect(dueAt(new Date("2027-02-04T10:00:00Z"), 1).toISOString()).toBe("2027-02-05T18:59:59.000Z");
    expect(dueAt(new Date("2027-02-05T10:00:00Z"), 1).toISOString()).toBe("2027-02-08T18:59:59.000Z");
    expect(dueAt(new Date("2027-02-05T10:00:00Z"), 5).toISOString()).toBe("2027-02-12T18:59:59.000Z");
  });
});
