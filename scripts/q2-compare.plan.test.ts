// Чат Q2: метрики сравнения «до / после» — на выдуманных строках (без текстов семей).
import { describe, expect, it } from "vitest";
import { isEmptiedRow, kinStories, lines, receiverBlocks, renderTable, snapshotOf, type ChapterRowLite, type StoryLite } from "./q2-compare.plan";

const F = "f1";
const T = "t1";
const row = (block: ChapterRowLite["block"], o: Partial<ChapterRowLite> = {}): ChapterRowLite => ({
  id: `row-${block}`,
  family_id: F,
  storyteller_id: T,
  block,
  lang: "ru",
  status: "ready",
  source_hash: "h",
  text: "Первый абзац главы, где рассказчица вспоминает свою школу и подруг по двору.\n\nВторой абзац — про учительницу и уроки на краю города.",
  story_order: [],
  checks: [],
  scores: {},
  updated_at: "2026-12-11T10:00:00Z",
  ...o,
});
// рассказ о работе отца на вопрос «Работа и дело» (W1 — о самой рассказчице) — вымышленный
const FATHER: StoryLite = { id: "w1", family_id: F, storyteller_id: T, block: "work", question_id: "work-01", text: "Отец мой всю жизнь на шахте проработал, крепильщиком. Отец уходил затемно, а приходил весь чёрный. Он говорил, что шахта кормит весь посёлок." };
const OWN: StoryLite = { id: "w2", family_id: F, storyteller_id: T, block: "work", question_id: "work-02", text: "Я пришла на почту в семьдесят втором, телеграммы разносила. Первый день весь посёлок обошла пешком." };

describe("Q2: метрики сравнения", () => {
  it("kinStories: рассказ об отце на вопрос о работе рассказчицы — кандидат; свой рассказ — нет", () => {
    expect(kinStories([FATHER, OWN]).map((s) => s.id)).toEqual(["w1"]);
  });

  it("до: рассказ об отце в «Работе» (в story_order) — kinInSelf 1; после: ушёл в «Корни», «Работа» снята с показа — 0", () => {
    const before = snapshotOf([row("work", { story_order: ["w1", "w2"], scores: { pairwise: { verdict: "chapter" } } })], [FATHER, OWN]);
    expect(before).toMatchObject({ sections: 1, shown: 1, kinCandidates: 1, kinInSelf: 1, emptied: 0, verdict: { chapter: 1, tie: 0, stories: 0, none: 0 } });
    const after = snapshotOf(
      [
        row("work", { story_order: ["w2"] }),
        row("roots", { story_order: ["w1"], scores: { fragments: { in: [{ storyId: "w1", block: "work" }] } } }),
      ],
      [FATHER, OWN],
    );
    expect(after).toMatchObject({ sections: 2, kinCandidates: 1, kinInSelf: 0, piecesIn: 1 });
  });

  it("глава снята: нет текста, rejected, причина #1142 — emptied, не показана", () => {
    const hidden = row("work", { status: "rejected", text: null, story_order: [], checks: [{ check: "structure", severity: "fail", detail: "… (#1142) …" }] });
    expect(isEmptiedRow(hidden)).toBe(true);
    const s = snapshotOf([hidden], [FATHER]);
    expect(s).toMatchObject({ sections: 1, rejected: 1, shown: 0, emptied: 1, kinInSelf: 0, failChecks: { structure: 1 } });
  });

  it("повторы и серии коротких абзацев считаются по тексту, но наружу — только числа", () => {
    const text = ["Жили мы бедно.", "Отец работал на шахте.", "Мать растила нас.", "Потом мы переехали в город."].join("\n\n");
    const s = snapshotOf([row("childhood", { text })], []);
    expect(s.shortRuns).toBe(1);
    expect(s.paragraphs).toBe(4);
    const table = renderTable(s, s);
    expect(table).not.toContain("шахте");
    expect(table).toContain("| Метрика | до (флаг выкл.) | после (assembler_q1) |");
  });

  it("receiverBlocks: блоки получателей из fragments.out, без самого раздела", () => {
    const rows = [row("work", { scores: { fragments: { out: [{ storyId: "w1", block: "roots" }, { storyId: "w3", block: "work" }] } } })];
    expect(receiverBlocks(rows)).toEqual([{ family: F, teller: T, block: "roots" }]);
  });

  it("lines: одна строка на метрику, до и после рядом", () => {
    const a = snapshotOf([row("work")], []);
    expect(lines(a, a).every((l) => l.before === l.after)).toBe(true);
  });
});
