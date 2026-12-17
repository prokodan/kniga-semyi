import { describe, expect, it } from "vitest";
import { dialogContext } from "./dialog-view";

const cards = [
  { id: "1", a: "Where were you born?", said: "In a village near the river." },
  { id: "2", a: "What was the village called?", said: "Ushtobe." },
  { id: "3", a: "Thank you. Who lived with you there?", said: "My grandmother." },
];

describe("dialogContext (#1360)", () => {
  it("первая реплика — без ответа перед ней", () => expect(dialogContext(cards, 0)).toEqual({ history: [], reactsTo: null }));
  it("ответ прошлой карточки — над текущей репликой, в истории не повторяется", () => {
    const c = dialogContext(cards, 2);
    expect(c.reactsTo).toBe("Ushtobe.");
    expect(c.history).toEqual([
      { id: "1", a: "Where were you born?", said: "In a village near the river." },
      { id: "2", a: "What was the village called?", said: null },
    ]);
  });
  it("каталог ru (без ответа) — как было: заглушка", () => {
    const c = dialogContext([{ id: "1", a: "Вопрос" }, { id: "2", a: "Ещё" }], 1);
    expect(c).toEqual({ history: [{ id: "1", a: "Вопрос", said: null }], reactsTo: null });
  });
});
