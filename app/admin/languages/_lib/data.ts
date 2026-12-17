import "server-only";
// Л2e (#1306, флаг review_v2): данные экрана «Языки» — матрица, страница слоя, ворота. Источники: задания носителям v2 (Л1e)
// и Н2 (review_links), находки (quality_findings), ступени (Л2b-1, lang_stages), отчёт eval (Л2b-2), пилот и сигналы (заглушки).
// Всё обезличено: семьи не читаем; задания — только каталог и вымышленные тексты.
import { linkStatus } from "@/app/admin/reviews/_lib/core";
import type { CheckBundle } from "@/app/admin/quality/checks/_lib/repo";
import { compareTally, readN2Answer, type CompareTally, type N2Kind } from "@/app/review/_lib/n2/core";
import { n2Rows, type N2Row } from "@/app/review/_lib/n2/store";
import { readAnswer } from "@/app/review/_lib/v2/core";
import { taskRows, type TaskRow } from "@/app/review/_lib/v2/store";
import type { ReviewTaskLang, ReviewTaskType } from "@/lib/types";
import { decisionCards, type DecisionCard } from "./decisions";
import {
  GATED,
  LANGS,
  LAYERS,
  STAGES,
  cellOf,
  evalGate,
  layerApplies,
  nextStage,
  pilotGate,
  reviewersGate,
  stageKey,
  type Cell,
  type Gate,
  type LangReport,
  type Layer,
  type PilotStats,
  type Stage,
} from "./model";
import { loadLangReport, pilotStats } from "./sources";
import { getStages, stageCeiling } from "./stages";

/** Какие задания питают слой. */
const V2_LAYER: Readonly<Record<ReviewTaskType, Layer[]>> = { phrases: ["phrases", "voice"], ui: ["ui"], book: ["book"] };
const N2_LAYER: Readonly<Record<N2Kind, Layer>> = { asr: "asr", book_compare: "story_book", dialog: "phrases" };

export interface TaskLine {
  linkId: string;
  lang: ReviewTaskLang;
  layer: Layer;
  /** phrases | ui | book | book_compare | asr | dialog */
  type: string;
  reviewer: string;
  created_at: string;
  status: "active" | "expired" | "revoked" | "done";
  cards: number;
  answered: number;
  /** Надёжность (только v2) */
  weight: number | null;
}

function answeredV2(b: CheckBundle): number {
  return b.items.filter((i) => b.feedback.some((f) => f.item_id === i.id && f.paragraph === -1 && (f.skipped || readAnswer(f.terms)))).length;
}
function answeredN2(b: CheckBundle): number {
  return b.items.filter((i) => b.feedback.some((f) => f.item_id === i.id && f.paragraph === -1 && readN2Answer(f.terms))).length;
}
const statusOf = (b: CheckBundle): TaskLine["status"] => (b.link.completed_at ? "done" : linkStatus(b.link));

export function taskLines(v2: readonly TaskRow[], n2: readonly N2Row[]): TaskLine[] {
  const out: TaskLine[] = [];
  for (const r of v2)
    for (const layer of V2_LAYER[r.type])
      out.push({
        linkId: r.bundle.link.id,
        lang: r.lang,
        layer,
        type: r.type,
        reviewer: r.bundle.link.reviewer_label,
        created_at: r.bundle.link.created_at,
        status: statusOf(r.bundle),
        cards: r.bundle.items.length,
        answered: answeredV2(r.bundle),
        weight: r.reliability.weight,
      });
  for (const r of n2)
    out.push({
      linkId: r.bundle.link.id,
      lang: r.lang,
      layer: N2_LAYER[r.kind],
      type: r.kind,
      reviewer: r.bundle.link.reviewer_label,
      created_at: r.bundle.link.created_at,
      status: statusOf(r.bundle),
      cards: r.bundle.items.length,
      answered: answeredN2(r.bundle),
      weight: null,
    });
  return out.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

/** «Книга: сравнение» по языку — победы пути «на языке рассказа». */
export function compareOf(n2: readonly N2Row[], lang: ReviewTaskLang): CompareTally {
  return compareTally(
    n2
      .filter((r) => r.kind === "book_compare" && r.lang === lang)
      .flatMap((r) =>
        r.bundle.items.map((i) => ({
          tag: i.prompt_version,
          answer: readN2Answer(r.bundle.feedback.find((f) => f.item_id === i.id && f.paragraph === -1)?.terms),
        })),
      ),
  );
}

export interface GateCard {
  lang: ReviewTaskLang;
  stage: Stage;
  next: Stage | null;
  eval: Gate;
  reviewers: Gate;
  pilot: Gate;
  /** Ворота следующей ступени зелёные и это ожидает решения (не «выключен → eval») */
  ok: boolean;
  /** Все условия следующей ступени зелёные (для подписи кнопки) */
  ready: boolean;
  /** Потолок реестра (lib/i18n/languages.ts): выше админка не поднимет */
  ceiling: Stage;
  ceilingNote: string | null;
}

/** Ворота: на eval нужен отчёт без 🔴; на носителей — + сравнения; на пилот и «для всех» — + пилот. */
export function gateCard(
  lang: ReviewTaskLang,
  stage: Stage,
  report: LangReport | null,
  cmp: CompareTally,
  pilot: PilotStats | null,
  cap: { ceiling: Stage; note: string | null } = { ceiling: "on", note: null },
): GateCard {
  const e = evalGate(report?.langs[lang], report?.overall);
  const r = reviewersGate({ wins: cmp.story, total: cmp.total });
  const p = pilotGate(pilot);
  const n = nextStage(stage);
  // выше потолка реестра следующей ступени нет (кнопку не показываем, а пишем почему)
  const next = n && STAGES.indexOf(n) <= STAGES.indexOf(cap.ceiling) ? n : null;
  const need: Gate[] = next === "eval" ? [] : next === "review" ? [e] : next === "pilot" ? [e, r] : next === "on" ? [e, r, p] : [];
  // «выключен → eval» — почин Данила, а не ожидание: в «Ждут решения» и «можно: …» не попадает
  const ready = next !== null && need.every((g) => g.state === "ok");
  return { lang, stage, next, eval: e, reviewers: r, pilot: p, ok: ready && stage !== "off", ready, ceiling: cap.ceiling, ceilingNote: cap.note };
}

export interface Overview {
  cells: Record<ReviewTaskLang, Record<Layer, Cell>>;
  decisions: DecisionCard[];
  /** «Ждут вашего решения: N» — карточки «Решений» + ворота, готовые к следующей ступени */
  waiting: number;
  gates: GateCard[];
  tasks: TaskLine[];
  report: LangReport | null;
  stages: Map<string, Stage>;
  errors: string[];
}

export async function overview(): Promise<Overview> {
  const errors: string[] = [];
  const [v2, n2, report, stages] = await Promise.all([
    taskRows().catch((e) => (errors.push(`задания v2: ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`), [] as TaskRow[])),
    n2Rows().catch((e) => (errors.push(`задания Н2: ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`), [] as N2Row[])),
    loadLangReport(),
    getStages().catch(() => new Map<string, Stage>()),
  ]);
  const decisions = await decisionCards(report).catch(() => [] as DecisionCard[]);
  const tasks = taskLines(v2, n2);
  const gates: GateCard[] = [];
  for (const lang of LANGS)
    if (layerApplies(lang, "story_book")) gates.push(gateCard(lang, stages.get(stageKey("story_book", lang)) ?? "off", report, compareOf(n2, lang), await pilotStats(lang), stageCeiling(lang)));
  const cells = {} as Overview["cells"];
  for (const lang of LANGS) {
    cells[lang] = {} as Record<Layer, Cell>;
    for (const layer of LAYERS) {
      const mine = tasks.filter((t) => t.lang === lang && t.layer === layer);
      const gate = gates.find((g) => g.lang === lang);
      cells[lang][layer] = cellOf({
        applies: layerApplies(lang, layer),
        pending: mine.filter((t) => t.status === "active").reduce((s, t) => s + (t.cards - t.answered), 0),
        findings: decisions.filter((d) => d.lang === lang && d.layer === layer).length,
        reviewed: mine.reduce((s, t) => s + t.answered, 0),
        stage: GATED.has(layer) ? (stages.get(stageKey(layer, lang)) ?? "off") : null,
        gateOk: GATED.has(layer) ? Boolean(gate?.ok) : false,
      });
    }
  }
  return { cells, decisions, waiting: decisions.length + gates.filter((g) => g.ok).length, gates, tasks, report, stages, errors };
}
