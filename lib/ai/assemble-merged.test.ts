// В3b (#1509, флаг book_editions): правило стыка разделов (prompts/assemble.merged.md) дописывается ТОЛЬКО к сборке
// объединённой главы Короткой. Глава одного раздела (Стандарт, Полная, семьи без версии) — промпт, версия и ключ ai_cache
// сборки прежние, байт в байт (решение Данила 18.12 по PR #1517).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EDITION_PROFILES } from "@/content/editions";
import { LIFE_BLOCKS } from "@/lib/types";
import { BLOCKS } from "@/content/questions/blocks";
import { loadPrompt, promptAddenda } from "./prompts";

const chapter = { storytellerName: "Вымышленный", gender: "m" as const, block: "childhood" as const, chapterTitle: "Детство", stories: [{ id: "s1", question: "", title: "", text: "Родился я в пятидесятом.", quote: "" }] };
const merged = EDITION_PROFILES.short.chapters.filter((c) => c.blocks.length > 1);

describe("В3b: правило стыка — только для объединённой главы Короткой", () => {
  it("у Короткой три объединённые главы — каждая получает дополнение merged (и язык после него)", () => {
    expect(merged.map((c) => c.title.ru)).toEqual(["Детство и юность", "Работа и семья", "Что пережили и что храним"]);
    for (const c of merged) {
      expect(promptAddenda("assemble", { ...chapter, block: c.blocks[0], chapterTitle: c.title.ru })).toEqual(["merged"]);
      expect(promptAddenda("assemble", { ...chapter, block: c.blocks[0], chapterTitle: c.title.ru, lang: "ko" })).toEqual(["merged", "ko"]);
      expect(promptAddenda("assemble", { ...chapter, block: c.blocks[0], chapterTitle: c.title.ru, lang: "kk" })).toEqual(["merged", "kk"]);
    }
  });

  it("глава одного раздела (названия всех 8 разделов) — без дополнения, как в main", () => {
    for (const b of LIFE_BLOCKS) {
      const title = BLOCKS.find((x) => x.id === b)?.ru ?? b;
      expect(promptAddenda("assemble", { ...chapter, block: b, chapterTitle: title })).toEqual([]);
      expect(promptAddenda("assemble", { ...chapter, block: b, chapterTitle: title, lang: "kk" })).toEqual(["kk"]);
    }
  });

  it("основной промпт сборки не содержит правила стыка; версия без дополнения — хэш самого assemble.md", async () => {
    const raw = readFileSync(path.join(process.cwd(), "prompts", "assemble.md"), "utf8");
    expect(raw).not.toContain("Стык разделов");
    const main = await loadPrompt("assemble");
    expect(main.text).toBe(raw);
    const withMerged = await loadPrompt("assemble", undefined, ["merged"]);
    expect(withMerged.version).not.toBe(main.version);
    expect(withMerged.text.startsWith(raw)).toBe(true);
    expect(withMerged.text).toContain("Стык разделов");
  });
});
