import { describe, expect, it } from "vitest";
import { outputSchemas } from "./types";

// V1 (#38): модель пишет "year": null — глава не должна падать на проверке схемы.
describe("facts: null в year / relation", () => {
  const base = { text_ru: "Текст главы.", title: "Детство", quote: "Текст главы.", block: "childhood" };

  it("edit принимает null и отдаёт undefined", () => {
    const parsed = outputSchemas.edit.safeParse({
      ...base,
      facts: [{ type: "person", value: "мама", year: null, relation: null }],
    });
    expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
    if (parsed.success) {
      expect(parsed.data.facts[0]).toEqual({ type: "person", value: "мама" });
    }
  });

  it("год числом по-прежнему сохраняется", () => {
    const parsed = outputSchemas.edit.safeParse({ ...base, facts: [{ type: "date", value: "переезд", year: 1957 }] });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.facts[0]!.year).toBe(1957);
  });

  // #498: один битый факт не роняет историю — eval сборщика терял из-за этого 8 историй из ≈ 340
  it("год строкой из четырёх цифр — число; не год («давно») — год отбрасывается, факт остаётся", () => {
    const parsed = outputSchemas.edit.parse({ ...base, facts: [{ type: "date", value: "переезд", year: "1957" }, { type: "date", value: "переезд", year: "давно" }] });
    expect(parsed.facts).toEqual([{ type: "date", value: "переезд", year: 1957 }, { type: "date", value: "переезд" }]);
  });

  it("битые факты приводятся или отбрасываются, правильные не меняются", () => {
    const parsed = outputSchemas.edit.parse({
      ...base,
      facts: [
        { type: "person", value: "Күләш", relation: "мама" },
        { type: "date", year: 1943 }, // нет value — год строкой
        { type: "date", value: 1949, year: 1949 }, // value числом
        { type: "year", value: "родилась", year: 1949 }, // type не из списка — синоним
        { type: "animal", value: "корова" }, // неизвестный type — event
        { type: "place" }, // нет значения — отбрасываем
        "Үштөбе", // не объект — отбрасываем
        null,
      ],
    });
    expect(parsed.facts).toEqual([
      { type: "person", value: "Күләш", relation: "мама" },
      { type: "date", value: "1943", year: 1943 },
      { type: "date", value: "1949", year: 1949 },
      { type: "date", value: "родилась", year: 1949 },
      { type: "event", value: "корова" },
    ]);
  });

  it("facts не массив — по-прежнему ошибка схемы; facts нет — пустой список", () => {
    expect(outputSchemas.edit.safeParse({ ...base, facts: "нет" }).success).toBe(false);
    expect(outputSchemas.edit.parse({ ...base }).facts).toEqual([]);
  });
});
