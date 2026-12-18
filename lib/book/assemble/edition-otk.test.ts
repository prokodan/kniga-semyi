// В3a (#1508, флаг book_editions): пороги ОТК Короткой — в проверках живого сборщика (checkChapter, coherencePasses), а не
// только в воротах eval версий. Одно место правды — lib/otk/spec.ts otkThresholdsFor. Стандарт, Полная и семья без версии —
// общие пороги, байт в байт как до В3a. Рассказчица вымышленная (q1.fixture.ts).
import { describe, expect, it } from "vitest";
import { outputSchemas } from "@/lib/ai/types";
import { OTK_THRESHOLDS, otkThresholdsFor } from "@/lib/otk/spec";
import { coherencePasses } from "./chapter";
import { checkChapter, compose } from "./checks";
import { tokens } from "./metrics";
import { vSource, vStory } from "./q1.fixture";
import type { ChapterSource } from "./source";

const wordCount = (s: string) => tokens(s).length;

const STORY =
  "Отец работал на мельнице у самой реки. Мама пекла хлеб для всей улицы, и по утрам пахло тестом. Мы с братом носили воду из колодца и пасли гусей на лугу. " +
  "Зимой катались с горы на санках, которые сделал дед. Летом бегали на речку ловить рыбу до самого вечера.";
// глава длиннее рассказа на ≈ 15 %: повтор фразы рассказчицы — новых слов нет, длина между 1,1 (Короткая) и 1,2 (общий порог)
const CHAPTER = `${STORY} Мы с братом носили воду и пасли гусей.`;

const lengthFails = (edition?: ChapterSource["edition"]) => {
  const src = vSource("childhood", [vStory("s1", "childhood-01", STORY)], edition ? { edition } : {});
  const out = outputSchemas.assemble.parse({ parts: [{ stories: ["s1"], text: CHAPTER, ladder: false }], epigraph: "", subtitle: "" });
  return checkChapter(src, compose(src, out)).issues.filter((i) => i.severity === "fail" && i.check === "length");
};

describe("#1508 · пороги ОТК версии в проверках сборщика", () => {
  it("длина главы между порогами Короткой и общим: Короткая — «длиннее историй», остальные — нет", () => {
    const ratio = wordCount(CHAPTER) / wordCount(STORY);
    expect(ratio).toBeGreaterThan(otkThresholdsFor("short").lengthMax);
    expect(ratio).toBeLessThan(OTK_THRESHOLDS.lengthMax);
    expect(lengthFails("short").map((i) => i.detail).join(" ")).toContain(`≤ ${otkThresholdsFor("short").lengthMax}`);
    expect(lengthFails("standard")).toEqual([]);
    expect(lengthFails("full")).toEqual([]);
    expect(lengthFails()).toEqual([]);
  });

  it("«Связность»: у Короткой порог выше (2,8 + полоса второй оценки), без версии — общий", () => {
    const avg = (OTK_THRESHOLDS.coherenceMin + otkThresholdsFor("short").coherenceMin) / 2;
    expect(coherencePasses({ avg })).toBe(true);
    expect(coherencePasses({ avg }, "standard")).toBe(true);
    expect(coherencePasses({ avg }, "full")).toBe(true);
    expect(coherencePasses({ avg }, "short")).toBe(false);
  });
});
