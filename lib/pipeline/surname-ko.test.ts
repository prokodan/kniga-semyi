// Багфикс 05.12 (staging, «Корни» ko failed): фамилия корё-сарам — по глоссарию, а не транслитерацией.
// Живая строка: авто-запись «Ким Пётр Санхович» = 킴 표트르 산호비치, переводчик дал 김, шаг fixed менял 김 → 킴,
// проверка glossary:surname — major → глава не принята.
import { describe, expect, it } from "vitest";
import { translateChapter, type TranslateChapterInput } from "@/lib/book/assemble/translate";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { namesForTranslate } from "./entities";
import { enforceDictNames, guardSpelling, hangulizeName } from "./name-dict";
import { applySpellings, learnSpellings, requiredSpellings } from "./names";
import { entityKo, glossarySurnameKo, withGlossarySurname } from "./surname-ko";

const auto = (name_ru: string, name_ko: string | null, extra: Record<string, unknown> = {}) => ({
  id: name_ru,
  kind: "person" as const,
  name_ru,
  name_ko,
  source: "auto" as const,
  story_ids: ["s1"],
  updated_at: "2026-12-05",
  ...extra,
});

// четыре строки из задачи: хранились транслитерацией (как в staging) → по глоссарию
const ROWS = [
  { ru: "Ким Пётр Санхович", stored: "킴 표트르 산호비치", want: "김 표트르 산호비치" },
  { ru: "Пак Ён Сук", stored: "팍 연 숙", want: "박 연 숙" },
  { ru: "Ли Ок Сун", stored: "리 옥 순", want: "이 옥 순" },
  { ru: "Тен Галина", stored: "텐 갈리나", want: "정 갈리나" },
];

describe("фамилия корё-сарам по глоссарию", () => {
  it("фамилии берутся из глоссария (не из списка в коде)", () => {
    expect(glossarySurnameKo("Ким")).toBe("김");
    expect(glossarySurnameKo("Цой")).toBe("최");
    expect(glossarySurnameKo("Тён")).toBe("정");
    expect(glossarySurnameKo("Хван")).toBe("황");
    expect(glossarySurnameKo("Пётр")).toBeNull();
    expect(glossarySurnameKo("ким")).toBeNull(); // только с заглавной, как в kr-check
  });

  it.each(ROWS)("$ru: $stored → $want", ({ ru, stored, want }) => {
    expect(withGlossarySurname(ru, stored)).toBe(want);
    expect(withGlossarySurname(ru, want)).toBe(want);
  });

  it("число слов не совпало или первое слово не фамилия — как есть", () => {
    expect(withGlossarySurname("Ким Пётр", "킴표트르")).toBe("킴표트르");
    expect(withGlossarySurname("Анна Петровна", "안나 페트로브나")).toBe("안나 페트로브나");
  });

  it("при создании: транслитерация по правилам и guardSpelling дают фамилию по глоссарию", () => {
    expect(hangulizeName("Ким Пётр Санхович").split(" ")[0]).toBe("김");
    expect(hangulizeName("Тен Галина").split(" ")[0]).toBe("정");
    expect(guardSpelling("Ким Пётр Санхович", "킴 표트르 산호비치")).toEqual({ ko: "김 표트르 산호비치", fixed: true });
    expect(guardSpelling("Ким Пётр Санхович", "김 표트르 산호비치")).toEqual({ ko: "김 표트르 산호비치", fixed: false });
  });

  it("при создании: learnSpellings пишет фамилию по глоссарию (с guard и без)", () => {
    const list = [auto("Ким Пётр Санхович", null), auto("Тен Галина", null)];
    const names = [{ ru: "Ким Пётр Санхович", ko: "킴 표트르 산호비치" }, { ru: "Тен Галина", ko: "텐 갈리나" }];
    expect(learnSpellings(list, names, "s1")).toEqual([
      { id: "Ким Пётр Санхович", name_ko: "김 표트르 산호비치" },
      { id: "Тен Галина", name_ko: "정 갈리나" },
    ]);
    expect(learnSpellings(list, names, "s1", guardSpelling).map((x) => x.name_ko)).toEqual(["김 표트르 산호비치", "정 갈리나"]);
  });

  it("при чтении: старые авто-записи исправляются без миграции; правка семьи — как есть", () => {
    const list = ROWS.map((r) => auto(r.ru, r.stored));
    expect(requiredSpellings(list)).toEqual(ROWS.map((r) => ({ ru: r.ru, ko: r.want })));
    expect(namesForTranslate(list)).toEqual(expect.arrayContaining(ROWS.map((r) => ({ ru: r.ru, ko: r.want }))));
    const fam = auto("Ким Пётр Санхович", "킴 표트르 산호비치", { source: "family" });
    expect(entityKo(fam)).toBe("킴 표트르 산호비치");
    expect(requiredSpellings([fam])).toEqual([{ ru: "Ким Пётр Санхович", ko: "킴 표트르 산호비치" }]);
  });

  it("шаг fixed не меняет глоссарную фамилию на транслитерацию (даже если словарь так записан)", () => {
    const out = { text_ko: "김 표트르 산호비치는 1937년에 왔다.", title_ko: "뿌리", quote_ko: "", names: [{ ru: "Ким Пётр Санхович", ko: "김 표트르 산호비치" }] };
    const stale = [{ ru: "Ким Пётр Санхович", ko: "킴 표트르 산호비치" }];
    const sp = applySpellings(out, stale);
    expect(sp.fixed).toEqual([]);
    expect(sp.out.text_ko).toContain("김 표트르 산호비치");
    expect(sp.out.names).toEqual([{ ru: "Ким Пётр Санхович", ko: "김 표트르 산호비치" }]);
    const dn = enforceDictNames("Ким Пётр Санхович приехал в 1937 году.", sp.out, stale);
    expect(dn.out.text_ko).toContain("김 표트르 산호비치");
    expect(dn.open).toEqual([]);
    // переводчик сам написал 킴 — приводим к глоссарию
    const bad = { ...out, text_ko: "킴 표트르 산호비치는 1937년에 왔다.", names: [{ ru: "Ким Пётр Санхович", ko: "킴 표트르 산호비치" }] };
    expect(applySpellings(bad, stale).out.text_ko).toContain("김 표트르 산호비치는");
  });
});

describe("глава ko «Корни» с авто-записями из словаря (живой баг staging)", () => {
  const chapter: TranslateChapterInput["chapter"] = {
    paragraphs: [
      { text: "Мой отец Ким Пётр Санхович родился в 1930 году.", ladder: false, stories: [] },
      { text: "Мама Пак Ён Сук и бабушка Ли Ок Сун пекли хлеб. Соседка Тен Галина приходила к нам.", ladder: false, stories: [] },
    ],
    captions: [],
    epigraph: "Мой отец Ким Пётр Санхович родился в 1930 году.",
    subtitle: "Корни",
  };
  // словарь как в staging: авто-записи с транслитерацией фамилии
  const entities = ROWS.map((r) => auto(r.ru, r.stored));
  const answer: AiOutput<"translate"> = {
    text_ko: "나의 아버지 김 표트르 산호비치는 1930년에 태어났다.\n\n어머니 박 연 숙과 할머니 이 옥 순은 빵을 구웠다. 이웃 정 갈리나가 우리 집에 왔다.",
    title_ko: "뿌리",
    quote_ko: "나의 아버지 김 표트르 산호비치는 1930년에 태어났다.",
    names: ROWS.map((r) => ({ ru: r.ru, ko: r.want })),
  };

  it("переводчик пишет 김 / 박 / 이 / 정 — шаг fixed их не трогает, glossary:surname нет, глава принята", async () => {
    const inputs: AiInput<"translate">[] = [];
    const ai = { async run(_s: string, i: unknown) { inputs.push(i as AiInput<"translate">); return answer as never; } } as never;
    const t = await translateChapter(ai, { lang: "ko", block: "roots", chapter, names: namesForTranslate(entities), required: requiredSpellings(entities) });
    expect(t.flags.filter((f) => f.rule.startsWith("glossary:surname"))).toEqual([]);
    expect(t.ok).toBe(true);
    expect(t.text).toContain("김 표트르 산호비치");
    expect(t.text).toContain("정 갈리나");
    expect(t.text).not.toMatch(/킴|팍|텐|(?<![가-힣])리 옥/);
    expect(t.fixed.filter((f) => /김.*→.*킴/.test(f))).toEqual([]);
    expect(t.nameErrors).toEqual([]);
    // переводчику в names — фамилии по глоссарию
    expect(inputs[0]!.names).toEqual(expect.arrayContaining([{ ru: "Ким Пётр Санхович", ko: "김 표트르 산호비치" }]));
  });

  it("даже со старым словарём во входе (required = 킴 …) шаг fixed не делает 김 → 킴", async () => {
    const ai = { async run() { return answer as never; } } as never;
    const stale = ROWS.map((r) => ({ ru: r.ru, ko: r.stored }));
    const t = await translateChapter(ai, { lang: "ko", block: "roots", chapter, names: stale, required: stale });
    expect(t.flags.filter((f) => f.rule.startsWith("glossary:surname"))).toEqual([]);
    expect(t.ok).toBe(true);
    expect(t.text).toContain("김 표트르 산호비치");
  });
});
