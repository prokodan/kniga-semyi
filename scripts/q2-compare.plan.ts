// Чат Q2 (#1142, флаг assembler_q1): метрики ОТК для сравнения «до / после» на staging — чистые функции без сети и базы.
// Считаем по строкам book_chapters и stories тестовых семей staging. Наружу — только числа и имена проверок: ни текстов,
// ни имён, ни рассказов (принцип приватности №1). Запускает scripts/q2-assembler-compare.ts (workflow q2-assembler-compare).
import { adjacentRepeats, shortRuns } from "@/lib/book/assemble/q1";
import { spineItemOf } from "@/lib/book/assemble/source";
import { SELF_ITEMS, subjectOf } from "@/lib/book/assemble/subject";
import { isMainRow, isShownChapter } from "@/lib/book/level/review";
import type { LifeBlock } from "@/lib/types";

/** Строка book_chapters — только то, что читают метрики. */
export interface ChapterRowLite {
  id: string;
  family_id: string;
  storyteller_id: string;
  block: LifeBlock;
  lang: string;
  status: string;
  source_hash: string;
  text: string | null;
  story_order: string[] | null;
  checks: { check: string; severity: string; detail?: string }[] | null;
  scores: Record<string, unknown> | null;
  review?: unknown;
  updated_at: string;
}

/** Готовый основной рассказ раздела с русским текстом. */
export interface StoryLite {
  id: string;
  family_id: string;
  storyteller_id: string;
  block: LifeBlock | null;
  question_id: string | null;
  text: string;
}

export interface Snapshot {
  /** главных (русских) строк глав */
  sections: number;
  ready: number;
  rejected: number;
  other: number;
  /** глав, которые читатель видит главой (isShownChapter) */
  shown: number;
  /** ОТК «глава против рассказов» (scores.pairwise.verdict): сколько глав — за главу / равно / за рассказы / без оценки */
  verdict: { chapter: number; tie: number; stories: number; none: number };
  paragraphs: number;
  words: number;
  /** Q1: фраз, повторяющих соседний абзац */
  repeats: number;
  /** Q1: серий ≥ 3 коротких абзацев подряд */
  shortRuns: number;
  /** проверки, у которых severity fail, — имя → число глав */
  failChecks: Record<string, number>;
  /** рассказов о родственнике на вопрос о самом рассказчике (по тексту), всего */
  kinCandidates: number;
  /** из них ещё стоят в главе своего раздела (в story_order) — «рассказ о родственнике в разделе рассказчика» */
  kinInSelf: number;
  /** чужих рассказов / кусков, пришедших в главы (scores.fragments.in) */
  piecesIn: number;
  /** глав, снятых с показа: в разделе не осталось рассказов (#1142) */
  emptied: number;
}

const paragraphsOf = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p && !/^#{1,6}\s/.test(p))
    .map((p) => ({ text: p, ladder: p.includes("\n") }));

export const isEmptiedRow = (r: Pick<ChapterRowLite, "status" | "text" | "checks">): boolean =>
  r.status === "rejected" && !r.text?.trim() && (r.checks ?? []).some((c) => c.check === "structure" && /#1142/.test(c.detail ?? ""));

/** Рассказы о родственнике, записанные на вопрос о самом рассказчике (SELF_ITEMS, subjectOf) — кандидаты на перенос по субъекту. */
export function kinStories(stories: readonly StoryLite[]): StoryLite[] {
  return stories.filter((s) => {
    if (!s.block) return false;
    const own = spineItemOf(s.question_id, s.block);
    return Boolean(own && SELF_ITEMS.has(own.id) && subjectOf(s.text, 2).kind === "kin");
  });
}

export function snapshotOf(rows: readonly ChapterRowLite[], stories: readonly StoryLite[]): Snapshot {
  const mains = rows.filter((r) => isMainRow(r as Parameters<typeof isMainRow>[0]));
  const out: Snapshot = {
    sections: mains.length,
    ready: 0,
    rejected: 0,
    other: 0,
    shown: 0,
    verdict: { chapter: 0, tie: 0, stories: 0, none: 0 },
    paragraphs: 0,
    words: 0,
    repeats: 0,
    shortRuns: 0,
    failChecks: {},
    kinCandidates: 0,
    kinInSelf: 0,
    piecesIn: 0,
    emptied: 0,
  };
  for (const r of mains) {
    if (r.status === "ready") out.ready += 1;
    else if (r.status === "rejected") out.rejected += 1;
    else out.other += 1;
    if (isShownChapter(r as Parameters<typeof isShownChapter>[0])) out.shown += 1;
    if (isEmptiedRow(r)) out.emptied += 1;
    const v = (r.scores?.pairwise as { verdict?: unknown } | undefined)?.verdict;
    if (v === "chapter" || v === "tie" || v === "stories") out.verdict[v] += 1;
    else out.verdict.none += 1;
    const ps = paragraphsOf(r.text ?? "");
    out.paragraphs += ps.length;
    out.words += ps.reduce((n, p) => n + (p.text.match(/[\p{L}\p{N}-]+/gu)?.length ?? 0), 0);
    out.repeats += adjacentRepeats(ps).length;
    out.shortRuns += shortRuns(ps);
    for (const name of new Set((r.checks ?? []).filter((c) => c.severity === "fail").map((c) => c.check))) out.failChecks[name] = (out.failChecks[name] ?? 0) + 1;
    const into = (r.scores?.fragments as { in?: unknown } | undefined)?.in;
    out.piecesIn += Array.isArray(into) ? into.length : 0;
  }
  const kin = kinStories(stories);
  out.kinCandidates = kin.length;
  const placed = new Set(mains.flatMap((r) => (r.story_order ?? []).map((id) => `${r.family_id}|${r.storyteller_id}|${r.block}|${id}`)));
  out.kinInSelf = kin.filter((s) => placed.has(`${s.family_id}|${s.storyteller_id}|${s.block}|${s.id}`)).length;
  return out;
}

const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)} %` : "—");

interface Line {
  label: string;
  before: string;
  after: string;
}

export function lines(b: Snapshot, a: Snapshot): Line[] {
  const n = (label: string, x: number, y: number): Line => ({ label, before: String(x), after: String(y) });
  const fails = (s: Snapshot) => Object.entries(s.failChecks).sort(([x], [y]) => x.localeCompare(y)).map(([k, v]) => `${k} ${v}`).join(", ") || "нет";
  return [
    n("Глав (главных строк)", b.sections, a.sections),
    n("Показано главой", b.shown, a.shown),
    n("Готово (ready)", b.ready, a.ready),
    n("Отклонено (rejected)", b.rejected, a.rejected),
    n("Глав снято: в разделе не осталось рассказов (#1142)", b.emptied, a.emptied),
    { label: "ОТК: глава против рассказов — за главу / равно / за рассказы / без оценки", before: `${b.verdict.chapter} / ${b.verdict.tie} / ${b.verdict.stories} / ${b.verdict.none}`, after: `${a.verdict.chapter} / ${a.verdict.tie} / ${a.verdict.stories} / ${a.verdict.none}` },
    { label: "Доля «за главу» от оценённых", before: pct(b.verdict.chapter, b.verdict.chapter + b.verdict.tie + b.verdict.stories), after: pct(a.verdict.chapter, a.verdict.chapter + a.verdict.tie + a.verdict.stories) },
    { label: "Проверки с отказом (имя — число глав)", before: fails(b), after: fails(a) },
    n("Абзацев", b.paragraphs, a.paragraphs),
    n("Слов в главах", b.words, a.words),
    n("Q1: повторы соседнего абзаца (фраз)", b.repeats, a.repeats),
    n("Q1: серии ≥ 3 коротких абзацев", b.shortRuns, a.shortRuns),
    n("Рассказов о родственнике на вопрос о рассказчике (всего)", b.kinCandidates, a.kinCandidates),
    n("Q1: из них остались в разделе рассказчика", b.kinInSelf, a.kinInSelf),
    n("Чужих рассказов / кусков в главах (fragments.in)", b.piecesIn, a.piecesIn),
  ];
}

export function renderTable(b: Snapshot, a: Snapshot): string {
  const rows = lines(b, a).map((l) => `| ${l.label} | ${l.before} | ${l.after} |`);
  return ["| Метрика | до (флаг выкл.) | после (assembler_q1) |", "| --- | --- | --- |", ...rows].join("\n");
}

/** Какие разделы будить после раскладки: блоки получателей из scores.fragments.out готовых глав. */
export function receiverBlocks(rows: readonly ChapterRowLite[]): { family: string; teller: string; block: LifeBlock }[] {
  const seen = new Map<string, { family: string; teller: string; block: LifeBlock }>();
  for (const r of rows) {
    const out = (r.scores?.fragments as { out?: unknown } | undefined)?.out;
    if (!Array.isArray(out)) continue;
    for (const p of out) {
      const block = (p as { block?: unknown }).block;
      if (typeof block !== "string" || block === r.block) continue;
      seen.set(`${r.family_id}|${r.storyteller_id}|${block}`, { family: r.family_id, teller: r.storyteller_id, block: block as LifeBlock });
    }
  }
  return [...seen.values()];
}
