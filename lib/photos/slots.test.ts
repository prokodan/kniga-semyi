// П0 (docs/v3/PRINT.md §9): сколько фото обещает версия — из её состава, а не из числа в тексте.
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { FREE_SLOT, isPhotoSlot, photoSlots, slotInEdition } from "./slots";

describe("места фото в книге", () => {
  it("«Короткая» — 5, «Стандарт» — 8, «Полная» — 10; книга без версии — 8", () => {
    expect([photoSlots("short"), photoSlots("standard"), photoSlots("full"), photoSlots(null)].map((s) => s.length)).toEqual([5, 8, 10, 8]);
    expect(photoSlots("full").filter((s) => s.kind === "section").map((s) => s.id)).toEqual(["grandkids_ask", "family_voices"]);
  });
  it("id не повторяются, бесплатная глава есть везде", () => {
    for (const e of ["short", "standard", "full", null] as const) {
      const ids = photoSlots(e).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(FREE_SLOT);
    }
  });
  it("книгу дополнили: фото объединённой главы переходит в первую из её глав", () => {
    expect(slotInEdition("childhood_youth", "standard")).toBe("childhood");
    expect(slotInEdition("childhood_youth", null)).toBe("childhood");
    for (const c of EDITION_PROFILES.short.chapters) expect(isPhotoSlot("full", slotInEdition(c.id, "full")!)).toBe(true);
  });
  it("своё место остаётся своим, неизвестное — null", () => {
    expect(slotInEdition("roots", "full")).toBe("roots");
    expect(slotInEdition("youth", "short")).toBe("childhood_youth");
    expect(slotInEdition("grandkids_ask", "standard")).toBeNull();
    expect(slotInEdition("../etc", "standard")).toBeNull();
  });
});
