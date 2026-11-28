// #381: корейский глоссарий перенесён из docs/glossary.md в пакет koryo (как KZ_GLOSSARY у kz).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { koryoGlossary } from "@/eval/kr-check";
import { KORYO_PACK } from "./pack";
import { KORYO_GLOSSARY } from "./glossary";

describe("глоссарий koryo (content/packs/koryo/glossary.ts)", () => {
  it("перенесено всё: 25 слов корё мар, реалии, топонимы, фамилии; у каждого — корейский эквивалент", () => {
    const by = (s: string) => KORYO_GLOSSARY.filter((t) => t.section === s).length;
    expect(by("koryo")).toBeGreaterThanOrEqual(25);
    expect(by("realia")).toBeGreaterThanOrEqual(19);
    expect(by("place")).toBeGreaterThanOrEqual(19);
    expect(by("surname")).toBeGreaterThanOrEqual(18);
    for (const t of KORYO_GLOSSARY) {
      expect(t.ru.length, t.ru.join()).toBeGreaterThan(0);
      expect(t.ko.some((k) => /[가-힣]/.test(k)), t.ru.join()).toBe(true);
    }
    // kr-check читает то же — ни одна запись не теряется при разборе
    expect(koryoGlossary()).toHaveLength(KORYO_GLOSSARY.length);
  });

  it("русские варианты без дублей между записями (иначе kr-check требует два разных эквивалента)", () => {
    const seen = new Map<string, string>();
    for (const t of KORYO_GLOSSARY)
      for (const v of t.ru) {
        const k = `${t.section === "place" || t.section === "surname" ? v : v.toLowerCase()}`;
        expect(seen.get(k), `${v} — уже в «${seen.get(k)}»`).toBeUndefined();
        seen.set(k, t.ru[0]!);
      }
  });

  it("пакет ссылается на файл; docs/glossary.md — только ссылка, без таблиц; маркер quality-propose на месте", () => {
    expect(KORYO_PACK.glossary?.file).toBe("content/packs/koryo/glossary.ts");
    const doc = readFileSync("docs/glossary.md", "utf8");
    expect(doc).toContain("content/packs/koryo/glossary.ts");
    expect(doc).not.toMatch(/^\|/m);
    expect(readFileSync("content/packs/koryo/glossary.ts", "utf8")).toContain("  // quality-propose: новые термины из отзывов носителей — над этой строкой");
  });
});
