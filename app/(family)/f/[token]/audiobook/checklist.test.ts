import { describe, expect, it } from "vitest";
import { buildChecklist, head, mustTick, nameIn, sortIn } from "./checklist";

const e = (kind: "person" | "place", name_ru: string, extra: Record<string, unknown> = {}) => ({ kind, name_ru, name_ko: null, ...extra }) as Parameters<typeof nameIn>[0];

describe("А3: чек-лист перед озвучкой", () => {
  it("имя на языке дорожки: ko / kk — своё написание, иначе основное", () => {
    expect(nameIn(e("person", "Ким Чер Су", { name_ko: "김철수" }), "ko")).toBe("김철수");
    expect(nameIn(e("person", "Сейткали", { name_kk: "Сейітқали" }), "kk")).toBe("Сейітқали");
    expect(nameIn(e("person", "Сейткали", { name_kk: " " }), "kk")).toBe("Сейткали");
    expect(nameIn(e("person", "Ким Чер Су", { name_ko: "김철수" }), "en")).toBe("Ким Чер Су");
  });

  it("сортировка по правилам языка без повторов (tr: İ и ı на своих местах)", () => {
    expect(sortIn(["Ушторе", "Алматы", "Алматы ", "Ташкент"], "ru")).toEqual(["Алматы", "Ташкент", "Ушторе"]);
    expect(sortIn(["İzmir", "Ilgaz", "Hatay"], "tr")).toEqual(["Hatay", "Ilgaz", "İzmir"]);
    expect(sortIn(["b", "a"], "xx-invalid-@@")).toEqual(["a", "b"]);
  });

  it("люди, места и годы: без дублей словаря, годы из рассказчика, словаря и фактов", () => {
    const c = buildChecklist({
      edition: null,
      lang: "ru",
      entities: [e("person", "Мария", { birth_year: 1945 }), e("person", "Маша", { same_as: "x" }), e("place", "Уштобе"), e("place", "Алматы")],
      facts: [
        { type: "date", value: "переехали в 1961 году" },
        { type: "event", value: "свадьба", year: 1968 },
        { type: "date", value: "давно" },
        { type: "event", value: "x", year: 99 },
      ],
      storyteller: { birth_year: 1940, death_year: null },
    });
    expect(c.people).toEqual(["Мария"]);
    expect(c.places).toEqual(["Алматы", "Уштобе"]);
    expect(c.dates).toEqual(["1940", "1945", "1961", "1968"]);
    expect(c.chapters.length).toBeGreaterThan(0);
  });

  it("#1981: известны главы, которые прочитает диктор, — в списке только они, а не все главы версии", () => {
    const base = { edition: null, lang: "ru", entities: [], facts: [] };
    expect(buildChecklist({ ...base, chapters: ["Глава 1. Корни", "Глава 2. Дорога"] }).chapters).toEqual(["Глава 1. Корни", "Глава 2. Дорога"]);
    expect(buildChecklist({ ...base, chapters: [] }).chapters).toEqual([]);
    expect(buildChecklist({ ...base, chapters: null }).chapters.length).toBeGreaterThan(2); // текст не прочитался — главы версии
  });

  it("#1981: пустой список отмечать не просят; главы — всегда", () => {
    expect(mustTick("people", [])).toBe(false);
    expect(mustTick("people", ["Мария"])).toBe(true);
    expect(mustTick("chapters", [])).toBe(true);
  });

  it("длинный список — первые 12 и «ещё N»", () => {
    const list = Array.from({ length: 15 }, (_, i) => `x${i}`);
    expect(head(list)).toEqual({ shown: list.slice(0, 12), more: 3 });
    expect(head(["a"])).toEqual({ shown: ["a"], more: 0 });
  });
});
