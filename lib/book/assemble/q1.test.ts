// Чат Q1 (#1083 #1084 #1085, флаг assembler_q1): кейсы находок Данила со staging 11.12 на вымышленной рассказчице
// (q1.fixture.ts). На main до правки — красные; с флагом — зелёные; без флага поведение прежнее.
import { describe, expect, it } from "vitest";
import { runTailCases } from "@/eval/assembler-cases";
import { outputSchemas } from "@/lib/ai/types";
import { checkChapter, compose, readerText, type ChapterParagraph } from "./checks";
import { splitSentences, tokens } from "./metrics";
import { chapterPieces, sentenceLedger, type TellerStory } from "./multi-topic";
import { adjacentRepeats, mergeShort, shortRuns, splitGlued } from "./q1";
import { subjectOf } from "./subject";
import { V1083_OUT, V1083_STORIES, V1084_FATHER_WORK, V1084_MOTHER_WITH_FATHER, V1084_OWN_WORK, V1084_ROOTS, V1085_OUT, V1085_STORIES, vSource, vStory } from "./q1.fixture";
import { orderStories, type ChapterSource } from "./source";

const q1 = (s: ChapterSource) => ({ ...s, q1: true }) as ChapterSource;
const prose = (ps: readonly ChapterParagraph[]) => ps.filter((p) => !p.ladder);
const words = (t: string) => tokens(t).length;
const stem = (t: string) => t.slice(0, Math.min(5, Math.max(3, t.length - 2)));
const content = (t: string) => new Set(tokens(t).filter((w) => w.length >= 4 || /^\d+$/.test(w)).map(stem));

/** Проверка eval «дубль факта в соседних абзацах»: фраза, почти целиком сказанная в соседнем абзаце (≥ 80 % слов). */
function adjacentDup(ps: readonly ChapterParagraph[]): string | null {
  const list = prose(ps);
  for (let i = 1; i < list.length; i++) {
    const before = content(list[i - 1]!.text);
    for (const s of splitSentences(list[i]!.text)) {
      const c = content(s);
      if (c.size >= 3 && [...c].filter((w) => before.has(w)).length / c.size >= 0.8) return s;
    }
  }
  return null;
}

/** Абзац, в котором стоят фразы двух историй (ответ на следующий вопрос приклеен к предыдущему). */
function glued(ps: readonly ChapterParagraph[], texts: Map<string, string>): string | null {
  for (const p of prose(ps)) {
    const owners = new Set(
      splitSentences(p.text)
        .map((s) => [...texts].find(([, t]) => t.includes(s.replace(/^А\s+/, "").replace(/^\p{Ll}/u, (c) => c.toUpperCase())))?.[0])
        .filter(Boolean),
    );
    if (owners.size > 1) return p.text;
  }
  return null;
}

/** «Лесенка» коротких абзацев: ≥ 3 абзацев подряд короче 25 слов. */
function shortRun(ps: readonly ChapterParagraph[]): number {
  let run = 0;
  let best = 0;
  for (const p of prose(ps)) {
    run = words(p.text) < 25 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

describe("#1083: ответ на уточнение не повторяет соседний абзац и не склеивается со следующим ответом", () => {
  const texts = new Map(V1083_STORIES.map((s) => [s.id, s.text]));
  const out = () => outputSchemas.assemble.parse(structuredClone(V1083_OUT));

  it("с флагом: повтора нет, ответ на следующий вопрос — своим абзацем, факты на месте", () => {
    const src = q1(vSource("youth", V1083_STORIES));
    const c = compose(src, out());
    expect(adjacentDup(c.paragraphs)).toBeNull();
    expect(glued(c.paragraphs, texts)).toBeNull();
    const text = readerText(c);
    for (const must of ["семилетка", "зимой по льду", "фанерный", "Анна Сергеевна", "сироток"]) expect(text).toContain(must);
    const teacher = c.paragraphs.find((p) => p.text.includes("Анна Сергеевна"))!;
    expect(teacher.stories[0]).toBe("s2");
    expect(checkChapter(src, c).issues.filter((i) => i.severity === "fail" && i.check === "facts")).toEqual([]);
  });

  it("без флага — как было (повтор и склейка остаются)", () => {
    const c = compose(vSource("youth", V1083_STORIES), out());
    expect(adjacentDup(c.paragraphs)).not.toBeNull();
    expect(glued(c.paragraphs, texts)).not.toBeNull();
  });
});

describe("#1085: короткие ответы одной темы — связным абзацем, без лесенки", () => {
  const out = () => outputSchemas.assemble.parse(structuredClone(V1085_OUT));

  it("с флагом: нет трёх коротких абзацев подряд, все ответы на месте и по порядку", () => {
    const c = compose(q1(vSource("childhood", V1085_STORIES)), out());
    expect(shortRun(c.paragraphs)).toBeLessThan(3);
    // порядок — порядок главы (костяк «Детства»), слова каждого ответа — целиком
    const order = orderStories(V1085_STORIES);
    const text = c.paragraphs.map((p) => p.text).join(" ");
    const at = order.map((s) => text.indexOf(s.text));
    expect(at.every((x) => x >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(c.storyOrder).toEqual(order.map((s) => s.id));
  });

  it("с флагом: «Трудные времена» и ответы о разных годах не сводим — граница времён остаётся", () => {
    const hard = V1085_STORIES.map((s, i) => ({ ...s, questionId: ["hardship-01", "hardship-02", "hardship-03", "hardship-04", "hardship-05"][i]! }));
    const c = compose(q1(vSource("hardship", hard)), outputSchemas.assemble.parse(structuredClone({ ...V1085_OUT, parts: orderStories(hard).map((s, i) => ({ stories: [`s${i + 1}`], text: s.text, ladder: false })) })));
    expect(c.paragraphs).toHaveLength(5);
    const years = [vStory("y1", "childhood-01", "Жили у станции, в пятьдесят девятом."), vStory("y2", "childhood-02", "В шестьдесят пятом играли в лапту.")];
    const out = outputSchemas.assemble.parse({ parts: orderStories(years).map((s, i) => ({ stories: [`s${i + 1}`], text: s.text })), epigraph: "", subtitle: "" });
    expect(compose(q1(vSource("childhood", years)), out).paragraphs).toHaveLength(2);
  });

  it("без флага — как было: пять коротких абзацев", () => {
    const c = compose(vSource("childhood", V1085_STORIES), out());
    expect(shortRun(c.paragraphs)).toBe(5);
  });
});

describe("#1084: раздел — по субъекту истории (о ком она), а не по вопросу", () => {
  const all: TellerStory[] = [V1084_ROOTS, V1084_MOTHER_WITH_FATHER, V1084_FATHER_WORK, V1084_OWN_WORK];
  const opts = { question: (q: string) => `Вопрос банка ${q}` };
  const on = { ...opts, q1: true } as typeof opts;

  it("с флагом: рассказ о работе отца уходит из «Работы и дела» в «Корни»; своя работа остаётся", () => {
    const work = chapterPieces("work", all, on);
    expect(work.stories.map((s) => s.id)).toEqual(["w2"]);
    const roots = chapterPieces("roots", all, on);
    const moved = roots.stories.find((s) => s.id === "w1");
    expect(moved?.from).toEqual({ block: "work", items: ["R4"], level: "full" });
    expect(moved?.text).toBe(V1084_FATHER_WORK.text);
  });

  it("с флагом: кусок о работе отца, отмеченный пунктом рассказчицы (W1), остаётся в «Корнях»", () => {
    const work = chapterPieces("work", all, on);
    expect(work.stories.some((s) => s.id === "r2")).toBe(false);
    const roots = chapterPieces("roots", all, on);
    expect(roots.stories.find((s) => s.id === "r2")?.text).toContain("крепильщиком");
    expect(roots.kept.some((k) => k.storyId === "r2" && k.item === "W1")).toBe(true);
  });

  it("с флагом: каждое предложение — ровно в одной главе", () => {
    expect(sentenceLedger(all, on)).toEqual({ lost: [], dup: [] });
  });

  it("без флага — как было: рассказ об отце в «Работе и деле»", () => {
    expect(chapterPieces("work", all, opts).stories.map((s) => s.id)).toContain("w1");
  });
});

describe("Q1: правила без лишних срабатываний", () => {
  it("subjectOf: о себе, смешанный рассказ и пересказ о родственнике с «я» — раздел не меняется", () => {
    expect(subjectOf("Я пришла на почту в семьдесят втором. Телеграммы разносила.").kind).toBe("self");
    expect(subjectOf("Отец мой тоже шахтёр был. А я пошла на почту, телеграммы разносила.").kind).toBe("self");
    expect(subjectOf("Мама учила меня шить. Я до сих пор шью, внукам платья.").kind).toBe("self");
    expect(subjectOf("На шахте тридцать лет отработал. Пришёл учеником, ушёл мастером.").kind).toBe("self");
  });

  it("subjectOf: рассказ о муже — «Любовь и семья», об отце с «он» — «Корни»", () => {
    expect(subjectOf("Муж мой, Пётр, водителем работал. Муж возил хлеб по сёлам. Он и в метель ездил.")).toEqual({ kind: "kin", role: "spouse", item: "L1" });
    expect(subjectOf("А көке мой шофёром был. Он на полуторке зерно возил. Он и ночью ездил.")).toEqual({ kind: "kin", role: "father", item: "R4" });
  });

  it("рассказ о родственнике на вопрос не о рассказчике (коллега, учитель) — на месте", () => {
    const colleague: TellerStory = { ...V1084_FATHER_WORK, id: "w5", questionId: "work-03", text: "Брат мой со мной на почте работал. Брат был начальником смены. Он нас всех и учил." };
    const all = [V1084_ROOTS, colleague];
    expect(chapterPieces("work", all, { question: () => "", q1: true } as never).stories.map((s) => s.id)).toEqual(["w5"]);
  });

  it("повтор: фраза с новым именем или числом — не повтор; короткая фраза — не повтор", () => {
    const ps = [
      { text: "Отец на шахте работал, крепильщиком.", ladder: false, stories: ["a"] },
      { text: "Отец на шахте работал с Петром Ивановичем. Работал, да.", ladder: false, stories: ["b"] },
    ];
    expect(adjacentRepeats(ps)).toEqual([]);
  });

  it("склейка: абзац одного рассказа не делим; два коротких ответа подряд не делим (их сводит mergeShort)", () => {
    const stories = [
      { id: "a", text: "Жили у станции. Отец на шахте работал, мама в столовой." },
      { id: "b", text: "Играли в лапту." },
      { id: "c", text: "Воду носила с колонки." },
    ];
    expect(splitGlued([{ text: stories[0]!.text, ladder: false, stories: ["a"] }], stories).split).toBe(0);
    expect(splitGlued([{ text: "Играли в лапту. Воду носила с колонки.", ladder: false, stories: ["b", "c"] }], stories).split).toBe(0);
  });

  it("сведение: абзацы длинного рассказа и лесенку не сводим; через подзаголовок — тоже", () => {
    const ps = [
      { text: "Играли в лапту.", ladder: false, stories: ["b"] },
      { text: "Ахмет\nЖақсыбек\nБайжан", ladder: true, stories: ["b"] },
      { text: "Воду носила с колонки.", ladder: false, stories: ["c"] },
      { text: "Портфель был фанерный.", ladder: false, stories: ["long"] },
    ];
    const r = mergeShort(ps, (p) => !p.stories.includes("long"), () => true);
    expect(r.merged).toBe(0);
    expect(mergeShort([ps[0]!, ps[2]!], () => true, () => false).merged).toBe(0);
    expect(mergeShort([ps[0]!, ps[2]!], () => true, () => true).paragraphs.map((p) => p.text)).toEqual(["Играли в лапту. Воду носила с колонки."]);
  });

  it("метрики eval: shortRuns считает серии из трёх коротких абзацев", () => {
    const short = { text: "Играли в лапту.", ladder: false };
    expect(shortRuns([short, short])).toBe(0);
    expect(shortRuns([short, short, short, short])).toBe(1);
  });
});

describe("кейсы eval Q1 (eval/assembler-cases.ts) на тех же главах", () => {
  const youth = (on: boolean) => readerText(compose(on ? q1(vSource("youth", V1083_STORIES)) : vSource("youth", V1083_STORIES), outputSchemas.assemble.parse(structuredClone(V1083_OUT))));
  const childhood = (on: boolean) => readerText(compose(on ? q1(vSource("childhood", V1085_STORIES)) : vSource("childhood", V1085_STORIES), outputSchemas.assemble.parse(structuredClone(V1085_OUT))));
  const run = (block: "youth" | "childhood", text: string) => runTailCases("vera", block, { text, answers: [] }).map((r) => [r.id, r.ok]);

  it("без флага — красные, с флагом — зелёные", () => {
    expect(run("youth", youth(false))).toEqual([["1083-repeat", false], ["1083-glued", false]]);
    expect(run("youth", youth(true))).toEqual([["1083-repeat", true], ["1083-glued", true]]);
    expect(run("childhood", childhood(false))).toEqual([["1085-short", false]]);
    expect(run("childhood", childhood(true))).toEqual([["1085-short", true]]);
  });
});

describe("Q1: повтор между сведёнными короткими ответами", () => {
  it("второй короткий ответ повторяет первый — после сведения повтор выпадает", () => {
    // повтор через абзац: до сведения он не соседний, после — в одном абзаце
    const stories = [vStory("a1", "childhood-01", "Жили в бараке у станции, две комнаты на семью."), vStory("a2", "childhood-04", "Воду носила с колонки."), vStory("a3", "childhood-05", "В бараке у станции жили, две комнаты на семью.")];
    const out = outputSchemas.assemble.parse({ parts: orderStories(stories).map((s, i) => ({ stories: [`s${i + 1}`], text: s.text })), epigraph: "", subtitle: "" });
    const c = compose(q1(vSource("childhood", stories)), out);
    expect(adjacentRepeats(c.paragraphs)).toEqual([]);
  });
});
