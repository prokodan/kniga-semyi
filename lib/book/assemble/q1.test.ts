// Чат Q1 (#1083 #1084 #1085, флаг assembler_q1): кейсы находок Данила со staging 11.12 на вымышленной рассказчице
// (q1.fixture.ts). На main до правки — красные; с флагом — зелёные; без флага поведение прежнее.
import { describe, expect, it } from "vitest";
import { outputSchemas } from "@/lib/ai/types";
import { checkChapter, compose, readerText, type ChapterParagraph } from "./checks";
import { splitSentences, tokens } from "./metrics";
import { chapterPieces, sentenceLedger, type TellerStory } from "./multi-topic";
import { V1083_OUT, V1083_STORIES, V1084_FATHER_WORK, V1084_MOTHER_WITH_FATHER, V1084_OWN_WORK, V1084_ROOTS, V1085_OUT, V1085_STORIES, vSource } from "./q1.fixture";
import type { ChapterSource } from "./source";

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
    const text = c.paragraphs.map((p) => p.text).join(" ");
    const at = V1085_STORIES.map((s) => text.indexOf(s.text));
    expect(at.every((x) => x >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(c.storyOrder).toEqual(V1085_STORIES.map((s) => s.id));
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
