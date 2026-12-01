// #447 §3.6 + #468: перевод главы целиком — структура абзацев и подзаголовков, годы, старшинство, один повтор. Без ключей.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { splitCaptions, translateChapter, type TranslateChapterInput } from "./translate";

const chapter: TranslateChapterInput["chapter"] = {
  paragraphs: [
    { text: "Родился я в 1952 году в Кызылорде.", ladder: false, stories: [] },
    { text: "Младший брат Гешка всё время болел.", ladder: false, stories: [] },
    { text: "Ахмет — мой отец\nЖаксыбек — его отец\nБайжан — дальше", ladder: true, stories: [] },
  ],
  captions: [{ paragraph: 1, text: "Наша семья", item: "R2" }],
  epigraph: "Родился я в 1952 году в Кызылорде.",
  subtitle: "В Кызылорде",
};
const names = [{ ru: "Гешка", ko: "게슈카" }, { ru: "Кызылорда", ko: "크질오르다" }];
const input: TranslateChapterInput = { lang: "ko", block: "roots", chapter, names, required: [] };

const fakeAi = (answers: AiOutput<"translate">[]) => {
  const inputs: AiInput<"translate">[] = [];
  return {
    inputs,
    ai: {
      async run(_step: string, i: unknown) {
        inputs.push(i as AiInput<"translate">);
        return answers[Math.min(inputs.length - 1, answers.length - 1)] as never;
      },
    } as never,
  };
};

const good: AiOutput<"translate"> = {
  text_ko: "나는 1952년에 크질오르다에서 태어났다.\n\n## 우리 가족\n\n남동생 게슈카는 늘 아팠다.\n\n아흐메트는 나의 아버지다\n자크시베크는 그의 아버지다\n바이잔은 그 위다",
  title_ko: "크질오르다에서",
  quote_ko: "나는 1952년에 크질오르다에서 태어났다.",
  names,
};

describe("splitCaptions", () => {
  it("строки «## » → подзаголовки по номерам абзацев; лесенка остаётся одним абзацем", () => {
    const s = splitCaptions(good.text_ko, chapter.captions);
    expect(s.paragraphs).toBe(3);
    expect(s.captions).toEqual([{ paragraph: 1, text: "우리 가족", item: "R2" }]);
    expect(s.text.split("\n\n")[2]!.split("\n")).toHaveLength(3);
    expect(s.text).not.toContain("##");
  });

  it("подзаголовок, приклеенный к абзацу одиночным переводом строки, тоже находится", () => {
    const s = splitCaptions("가.\n\n## 우리 가족\n나.\n\n다.", chapter.captions);
    expect(s.paragraphs).toBe(3);
    expect(s.captions[0]).toMatchObject({ paragraph: 1, text: "우리 가족" });
  });
});

describe("translateChapter", () => {
  it("вход: глава целиком с подзаголовками, chapter: true, глоссарий семьи; хороший перевод — один вызов", async () => {
    const f = fakeAi([good]);
    const t = await translateChapter(f.ai, input);
    expect(f.inputs).toHaveLength(1);
    expect(f.inputs[0]).toMatchObject({ chapter: true, names, title: "В Кызылорде" });
    expect(f.inputs[0]!.text_ru).toContain("## Наша семья\n\nМладший брат Гешка");
    expect(f.inputs[0]).not.toHaveProperty("retry_note");
    expect(t.attempts).toBe(1);
    expect(t.flags.filter((x) => x.rule.startsWith("guard") || x.rule === "structure")).toEqual([]);
    expect(t.captions).toEqual([{ paragraph: 1, text: "우리 가족", item: "R2" }]);
    expect(t.text.split("\n\n")).toHaveLength(3);
  });

  it("#468: «1년에» и «게슈카 오빠» исправляются без ИИ — повтор не нужен", async () => {
    const bad = { ...good, text_ko: good.text_ko.replace("1952년에", "1년에").replace("남동생 게슈카는", "게슈카 오빠는"), quote_ko: "나는 1년에 크질오르다에서 태어났다." };
    const f = fakeAi([bad]);
    const t = await translateChapter(f.ai, input);
    expect(t.text).toContain("1952년에");
    expect(t.text).toContain("남동생 게슈카는");
    expect(t.epigraph).toContain("1952년에");
    expect(t.fixed.join(" ")).toMatch(/year: 1년.*sibling/);
    expect(t.flags.filter((x) => x.rule.startsWith("guard"))).toEqual([]);
    expect(f.inputs).toHaveLength(1);
  });

  it("сломана структура абзацев — один повтор с замечанием; лучше не стало — перевод не проходит (ok: false)", async () => {
    const merged = { ...good, text_ko: good.text_ko.replace("\n\n## 우리 가족\n\n", " ") };
    const f = fakeAi([merged, good]);
    const t = await translateChapter(f.ai, input);
    expect(f.inputs).toHaveLength(2);
    expect(f.inputs[1]!.retry_note).toMatch(/абзацев в переводе 2, в оригинале 3/);
    expect(t.attempts).toBe(2);
    expect(t.flags.filter((x) => x.rule === "structure")).toEqual([]);
    const still = await translateChapter(fakeAi([merged]).ai, input);
    expect(still.ok).toBe(false);
    expect(still.flags.some((x) => x.rule === "structure" && x.severity === "major")).toBe(true);
  });

  it("заглушка роутера держит структуру главы (ko и kk): абзацы, подзаголовки, лесенка, годы", async () => {
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    for (const lang of ["ko", "kk"] as const) {
      const t = await translateChapter(router, { ...input, lang });
      expect(t.text.split("\n\n"), lang).toHaveLength(3);
      expect(t.captions, lang).toHaveLength(1);
      expect(t.text, lang).toContain("1952");
      expect(t.flags.filter((x) => x.rule === "structure" || x.rule === "guard:year"), lang).toEqual([]);
    }
  });
});
