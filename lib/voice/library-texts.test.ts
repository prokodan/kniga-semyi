import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { bankFor } from "@/content/questions/spine";
import { ENGINE_PHRASES, libraryTexts } from "./library-texts";
import { textKey } from "./text";

describe("#572 студийная библиотека: что в неё входит", () => {
  it("фразы движка дословно есть в lib/interview/engine.ts (поменяли там — поменяйте в ENGINE_PHRASES)", () => {
    const engine = readFileSync(path.join(process.cwd(), "lib/interview/engine.ts"), "utf8");
    for (const [name, text] of Object.entries(ENGINE_PHRASES)) expect(engine, name).toContain(`"${text}"`);
  });

  it("все вопросы банка v2 (по-русски, все пакеты) — в библиотеке; без повторов", () => {
    const keys = new Set(libraryTexts().map((t) => t.key));
    for (const packs of [["general"], ["general", "koryo"], ["general", "kz"], ["general", "ua"]]) {
      for (const q of bankFor(packs, "ru", { bookAssembler: true })) expect(keys.has(textKey(q.ru)), `${packs.join("+")}: ${q.id}`).toBe(true);
    }
    expect(keys.size).toBe(libraryTexts().length);
  });

  it("мостики, переходы разделов, бережные приписки и переспросы — тоже; фраз с подстановкой («${…}») нет", () => {
    const t = libraryTexts();
    expect(t.some((x) => x.text === "Спасибо! Теперь давайте поговорим о вашем детстве.")).toBe(true);
    expect(t.some((x) => x.kind === "gentle" && x.text === "Если не хочется — можно пропустить.")).toBe(true);
    expect(t.some((x) => x.kind === "reask" && x.text === "Если не так — поправьте меня.")).toBe(true);
    expect(t.every((x) => !/\$\{|«\s*»/.test(x.text))).toBe(true);
  });
});
