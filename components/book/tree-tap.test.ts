import { describe, expect, it } from "vitest";
import { CARD } from "@/lib/tree/layout";
import { tapArea } from "./tree-tap";

describe("#2009: «+ ещё N» нажимается на любом масштабе", () => {
  it.each([0.2, 0.29, 0.5, 0.75, 1, 1.6])("масштаб %s — поле от 48 px", (s) => {
    const a = tapArea(s);
    expect((CARD.chipW - a.left - a.right) * s).toBeGreaterThanOrEqual(47.99);
    expect((CARD.chipH - a.top - a.bottom) * s).toBeGreaterThanOrEqual(47.99);
  });
  it("крупно — поле равно самой кнопке, вверх на чужую карточку не лезет", () => {
    expect(tapArea(1.6)).toEqual({ left: 0, right: 0, top: 0, bottom: 0 });
    expect(tapArea(0.2).top).toBe(-10);
  });
});
