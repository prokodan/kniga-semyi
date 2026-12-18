// А1 (#1519): заставки глав аудиокниги — тексты и попадание в студийную библиотеку.
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { libraryTexts, voicedLangs } from "@/lib/voice/library-texts";
import { normalizeText, textKey } from "@/lib/voice/text";
import { audiobookChapters, chapterLabel, chapterNumberText, introTexts, MAX_CHAPTERS } from "./intro";
import { canMove, paidStatus } from "./types";

describe("А1 заставки глав", () => {
  it("номер главы на языках; языка нет — без заставки номера", () => {
    expect(chapterNumberText("ru", 3)).toBe("Глава 3.");
    expect(chapterNumberText("ko", 2)).toBe("제2장.");
    expect(chapterNumberText("xx", 1)).toBeNull();
  });

  it("главы по версии; без версии — 8 разделов", () => {
    expect(audiobookChapters(null)).toBe(EDITION_PROFILES.standard.chapters);
    expect(audiobookChapters("short").length).toBeLessThan(audiobookChapters("full").length);
    const ch = EDITION_PROFILES.standard.chapters[0]!;
    expect(chapterLabel(ch, "ru", 1)).toMatch(/^Глава 1\. \S/);
    expect(chapterLabel(ch, "ru", 1)).not.toMatch(/\.$/);
  });

  it("все заставки (номера 1…12 и названия глав всех версий) — в библиотеке голоса, по-русски и на языках с голосом", () => {
    const keys = new Set(libraryTexts().map((t) => t.key));
    for (const lang of ["ru", ...voicedLangs()]) {
      const texts = introTexts(lang);
      expect(texts.filter((t) => t.ref.startsWith("audiobook:ch:")).length).toBe(MAX_CHAPTERS);
      for (const t of texts) expect(keys.has(textKey(normalizeText(t.text))), `${lang} ${t.ref}`).toBe(true);
    }
  });

  it("статусы: оплата B → в очередь, A → подтверждение; из «готово» — только пересборка", () => {
    expect(paidStatus("B")).toBe("queued");
    expect(paidStatus("A")).toBe("awaiting_confirm");
    expect(canMove("awaiting_payment", "building")).toBe(false);
    expect(canMove("ready", "queued")).toBe(true);
    expect(canMove("ready", "building")).toBe(false);
  });
});
