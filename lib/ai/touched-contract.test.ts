// #677 A, PR-0 «контракт»: поле touched в ответе completeness и вход spineAll. Поведение не меняется: без spineAll —
// ни входа, ни поля; заглушка ИИ при spineAll отвечает touched пустым.
import { describe, expect, it } from "vitest";
import type { StoryTouched } from "@/lib/types";
import { mockOutput } from "./providers/mock";
import { inputSchemas, outputSchemas, type AiOutput } from "./types";

const base = { questionText: "Где вы родились?", block: "roots", minimum: ["где", "когда"], followupsAsked: 0, maxFollowups: 3 } as const;
const LONG = "Ну, значит, родился я в Уштобе, в сороковом. Родители из-под Посьета, в тридцать седьмом их привезли в товарняке. ".repeat(3);
const spineAll = [
  { id: "R3", questionId: "roots-03", block: "roots", title: "Мама", minimum: "имя, чем занималась" },
  { id: "H4", block: "hardship", title: "Переселение", minimum: "как ехали, что запомнилось" },
] as const;
const entry = { item: "R3", questionId: "roots-03", level: "partial", missing: ["имя мамы"], cue: "Мама шила на всю улицу", quote: { start: "Мама шила", end: "до ночи стучала" } };
const ok = { covered: ["где"], missing: [], followup: null, done: true, offTopicBlock: null };

describe("#677 A: контракт touched / spineAll", () => {
  it("вход spineAll необязателен; задан — список пунктов (id, глава, заголовок, минимум ≤ 60)", () => {
    expect(inputSchemas.completeness.safeParse({ ...base, answer: "В Уштобе" }).success).toBe(true);
    expect(inputSchemas.completeness.safeParse({ ...base, answer: "В Уштобе", spineAll }).success).toBe(true);
    const tooLong = [{ ...spineAll[0], minimum: "м".repeat(61) }];
    expect(inputSchemas.completeness.safeParse({ ...base, answer: "В Уштобе", spineAll: tooLong }).success).toBe(false);
  });

  it("ответ без touched — как раньше (поля нет)", () => {
    const out = outputSchemas.completeness.parse(ok);
    expect("touched" in out && out.touched !== undefined).toBe(false);
  });

  it("touched по контракту разбирается", () => {
    const out = outputSchemas.completeness.parse({ ...ok, touched: [entry, { ...entry, item: "H4", questionId: undefined, level: "full", missing: [] }] });
    expect(out.touched).toHaveLength(2);
    expect(out.touched?.[0]).toEqual(entry);
  });

  it("кривое touched — .catch(undefined): остальной ответ цел", () => {
    for (const bad of [
      [{ ...entry, level: "maybe" }],
      [{ ...entry, missing: ["a", "b", "c", "d"] }],
      [{ ...entry, cue: "c".repeat(121) }],
      Array.from({ length: 9 }, () => entry),
      "R3",
      [{ ...entry, quote: undefined }],
    ]) {
      const out = outputSchemas.completeness.parse({ ...ok, touched: bad });
      expect(out.touched).toBeUndefined();
      expect(out.done).toBe(true);
    }
  });

  it("заглушка ИИ: со spineAll — touched пустой, без spineAll — поля нет", () => {
    const withAll = mockOutput("completeness", { ...base, answer: LONG, spineAll: [...spineAll] } as never) as Record<string, unknown>;
    expect(withAll.touched).toEqual([]);
    expect(outputSchemas.completeness.parse(withAll).touched).toEqual([]);
    const shortWithAll = mockOutput("completeness", { ...base, answer: "В Уштобе", spineAll: [...spineAll] } as never) as Record<string, unknown>;
    expect(shortWithAll.touched).toEqual([]);
    const without = mockOutput("completeness", { ...base, answer: LONG } as never) as Record<string, unknown>;
    expect("touched" in without).toBe(false);
  });

  it("тип StoryTouched совместим с элементом ответа", () => {
    const t: NonNullable<AiOutput<"completeness">["touched"]>[number] = entry as never;
    const s: StoryTouched = t;
    expect(s.item).toBe("R3");
  });
});
