// #355 (v2 Q4, docs/v2/QUALITY_LOOP.md §3.4–3.5, §5.4–5.5): «до / после» предложения правки.
//   PR quality/<пара>-<дата> → eval только по паре этого PR (её персонажи) + золотой набор этой пары →
//   quality_proposals.eval_before / eval_after (PairEval) → вкладка «Изменения» (было / стало, «Одобрить» / «Отклонить»),
//   «История» и уведомление бота. Чистые функции — без сети и базы (тест lib/quality/proposal-eval.test.ts):
//   тот же код у scripts/quality-eval-result.ts (workflow eval) и в админке.
// Авто-слияния нет (решение Данила 28.11: одобряет всегда человек) — см. automergeEligible: место под флаг quality_automerge.
import type { EvalSummary } from "@/eval/quality";
import type { GoldenVerdict } from "@/eval/reviews/format";
import { isQualityPair, type QualityPair } from "./types";

// ---------------- пара PR ----------------

/** Персонажи eval для пары: ru → ko — kim, pak, tsoi (банк V0); ru → kk — serik; kk → ru — kuljamal (рассказ по-казахски). */
export const PAIR_PERSONAS: Record<QualityPair, readonly string[]> = {
  "ru-ko": ["kim", "pak", "tsoi"],
  "ru-kk": ["serik"],
  "kk-ru": ["kuljamal"],
};

/** Ветка quality-propose: quality/<пара>-<YYYYMMDD>[-N] → пара; иначе null. */
export function pairOfBranch(branch: string | null | undefined): QualityPair | null {
  const m = /^quality\/([a-z]{2}-[a-z]{2})-\d{8}(?:-[0-9]+)?$/.exec(branch ?? "");
  return m && isQualityPair(m[1]) ? m[1] : null;
}

/** «ru-kk» → «ru→kk» — как в тексте дизайна и бота. */
export const pairArrow = (pair: string) => pair.replace("-", "→");

// ---------------- результат eval по паре ----------------

export interface GoldenSummary {
  closer: number;
  farther: number;
  same: number;
  /** проверено абзацев */
  total: number;
  /** не проверено (квота, ИИ не ответил) */
  skipped: number;
  /** абзацев, где потеряны числа / факты правки носителя — 🔴 */
  facts_red: number;
  method: "judge" | "chrF" | "mixed" | null;
}

export interface PairEval {
  v: 1;
  pair: QualityPair;
  /** «до» — базовая ветка, «после» — PR #N */
  label: string;
  at: string;
  /** коммит прогона (merge-коммит PR) */
  commit: string | null;
  /** голова PR, к которой относится оценка: новый push → оценка устарела */
  head_sha: string | null;
  mock: boolean;
  run_url: string | null;
  personas: string[];
  chapters: number;
  /** ошибок прогона (обрыв, ИИ не ответил) — цифры не показательны */
  errors: number;
  /** Смысл 1–5: ko — обратный перевод KR → RU (судья); kk — доля фактов после обратного перевода, 1–5 */
  meaning: number | null;
  meaning_how: "back_translation" | "back_facts" | null;
  /** Естественность 1–5: eval пока не меряет (только носители в /review) — null */
  natural: number | null;
  /** Обращение и регистр — флажков (ko: смешение 해요체 / 한다체…; kk: «сен» к старшим, «сендер» к внукам) */
  register: number | null;
  /** Имена — флажков (одно имя — одно написание) */
  names: number | null;
  /** Флажки kr-check / kk-check без ИИ — всего */
  check_flags: number | null;
  /** Судья обратного перевода (только ko): major / minor */
  judge_major: number | null;
  judge_minor: number | null;
  facts_lost: number;
  facts_distorted: number;
  golden: GoldenSummary | null;
}

const round2 = (x: number) => Math.round(x * 100) / 100;
const avg = (xs: number[]) => (xs.length ? round2(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function goldenSummaryOf(verdicts: readonly Pick<GoldenVerdict, "verdict" | "missing" | "method">[], skipped = 0): GoldenSummary {
  const c = (v: GoldenVerdict["verdict"]) => verdicts.filter((x) => x.verdict === v).length;
  const judged = verdicts.filter((v) => v.method === "judge").length;
  return {
    closer: c("closer"),
    farther: c("farther"),
    same: c("same"),
    total: verdicts.length,
    skipped,
    facts_red: verdicts.filter((v) => v.missing.length > 0).length,
    method: !verdicts.length ? null : judged === verdicts.length ? "judge" : judged ? "mixed" : "chrF",
  };
}

/** Сводка eval (scripts/eval.ts --json) → метрики пары. Прогоны чужих персонажей не считаем. */
export function pairEvalOf(
  s: Pick<EvalSummary, "runs" | "mock" | "label" | "startedAt" | "commit">,
  pair: QualityPair,
  opts: { golden?: GoldenSummary | null; headSha?: string | null; runUrl?: string | null; label?: string } = {},
): PairEval {
  const mine = s.runs.filter((r) => PAIR_PERSONAS[pair].includes(r.persona));
  const runs = mine.length ? mine : s.runs;
  const base = {
    v: 1 as const,
    pair,
    label: opts.label ?? s.label,
    at: s.startedAt,
    commit: s.commit ?? null,
    head_sha: opts.headSha ?? null,
    mock: s.mock,
    run_url: opts.runUrl ?? null,
    personas: runs.map((r) => r.persona),
    chapters: sum(runs.map((r) => r.chapters)),
    errors: sum(runs.map((r) => r.errors.length)),
    natural: null,
    golden: opts.golden ?? null,
  };
  if (pair === "ru-ko") {
    const rules = runs.map((r) => r.krRules).filter((x): x is NonNullable<typeof x> => Boolean(x));
    const rulesSum = (k: "paren" | "glossary" | "style" | "names" | "cyrillic" | "other") => sum(rules.map((x) => x[k] ?? 0));
    return {
      ...base,
      meaning: avg(runs.flatMap((r) => r.chapterQuality.flatMap((c) => (c.meaning === null ? [] : [c.meaning])))),
      meaning_how: "back_translation",
      register: rules.length ? rulesSum("style") : null,
      names: rules.length ? rulesSum("names") : null,
      check_flags: rules.length ? sum((["paren", "glossary", "style", "names", "cyrillic", "other"] as const).map(rulesSum)) : null,
      judge_major: sum(runs.map((r) => r.krMajor)),
      judge_minor: sum(runs.map((r) => r.krMinor)),
      facts_lost: sum(runs.map((r) => r.facts.lost)),
      facts_distorted: sum(runs.map((r) => r.facts.distorted)),
    };
  }
  // казахский (ru → kk, kk → ru): kk-check без ИИ + факты после обратного перевода
  const kk = runs.map((r) => r.kk).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const flags = kk.flatMap((k) => k.flags);
  const back = kk.map((k) => k.backFacts).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const backTotal = sum(back.map((b) => b.total));
  const backFound = sum(back.map((b) => b.found));
  const backDist = sum(back.map((b) => b.distorted));
  return {
    ...base,
    meaning: backTotal ? round2(1 + (4 * (backFound + backDist / 2)) / backTotal) : null,
    meaning_how: backTotal ? "back_facts" : null,
    register: kk.length ? flags.filter((f) => f.rule.startsWith("style:")).length : null,
    names: kk.length ? flags.filter((f) => f.rule === "names").length : null,
    check_flags: kk.length ? flags.length : null,
    judge_major: null,
    judge_minor: null,
    facts_lost: sum(runs.map((r) => r.facts.lost)) + sum(back.map((b) => b.lost)),
    facts_distorted: sum(runs.map((r) => r.facts.distorted)) + backDist,
  };
}

/** jsonb из базы → PairEval (или null, если это не он). */
export function asPairEval(x: unknown): PairEval | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Partial<PairEval>;
  return o.v === 1 && typeof o.pair === "string" && isQualityPair(o.pair) ? (o as PairEval) : null;
}

// ---------------- было / стало ----------------

type Better = "up" | "down";
export interface EvalRowDef {
  key: string;
  label: string;
  hint: string;
  better: Better;
  score: boolean;
  get: (e: PairEval) => number | null;
}

/** Строки таблицы «было / стало» (§3.4): смысл, естественность, регистр, имена, флажки проверок, судья, факты. */
export const EVAL_ROWS: readonly EvalRowDef[] = [
  {
    key: "meaning",
    label: "Смысл, 1–5",
    hint: "ko — обратный перевод KR → RU (судья); kk — доля фактов после обратного перевода kk → ru, в шкале 1–5",
    better: "up",
    score: true,
    get: (e) => e.meaning,
  },
  { key: "natural", label: "Естественность, 1–5", hint: "eval пока не меряет — только носители в /review", better: "up", score: true, get: (e) => e.natural },
  { key: "register", label: "Обращение и регистр, флажков", hint: "ko: смешение 해요체 / 한다체, 습니다체; kk: «сен» к старшим, «сендер» к внукам", better: "down", score: false, get: (e) => e.register },
  { key: "names", label: "Имена, флажков", hint: "одно имя — одно написание во всей книге", better: "down", score: false, get: (e) => e.names },
  { key: "check_flags", label: "Флажки kr-check / kk-check", hint: "правила без ИИ: скобки, глоссарий, стиль, имена, алфавит, правила из отзывов", better: "down", score: false, get: (e) => e.check_flags },
  { key: "judge_major", label: "Судья KR: major", hint: "сомнительные места по обратному переводу (только корейский)", better: "down", score: false, get: (e) => e.judge_major },
  { key: "facts_lost", label: "Факты потеряны", hint: "в главе и после обратного перевода — 🔴, если стало больше", better: "down", score: false, get: (e) => e.facts_lost },
  { key: "facts_distorted", label: "Факты искажены", hint: "🔴, если стало больше", better: "down", score: false, get: (e) => e.facts_distorted },
];

export type RowTone = "better" | "worse" | "same" | "none";
export interface EvalRow {
  key: string;
  label: string;
  hint: string;
  score: boolean;
  before: number | null;
  after: number | null;
  delta: number | null;
  tone: RowTone;
}

export function evalRows(before: PairEval | null, after: PairEval | null): EvalRow[] {
  return EVAL_ROWS.map((d) => {
    const b = before ? d.get(before) : null;
    const a = after ? d.get(after) : null;
    const delta = b === null || a === null ? null : round2(a - b);
    const tone: RowTone = delta === null ? "none" : Math.abs(delta) < 1e-9 ? "same" : (d.better === "up" ? delta > 0 : delta < 0) ? "better" : "worse";
    return { key: d.key, label: d.label, hint: d.hint, score: d.score, before: b, after: a, delta, tone };
  });
}

export const fmtMetric = (x: number | null, score: boolean) => (x === null ? "—" : score ? x.toFixed(1) : String(x));

/** Насколько смысл может упасть без 🔴 (шум судьи между прогонами) */
export const MEANING_DROP_RED = 0.5;

export interface EvalVerdict {
  /** 🔴 — одобрить нельзя */
  red: boolean;
  reasons: string[];
  better: number;
  worse: number;
}

/** 🔴 по фактам (правило AGENTS.md) + золотой набор с потерянными фактами правки + смысл упал на ≥ 0.5. */
export function evalVerdict(before: PairEval | null, after: PairEval | null): EvalVerdict {
  const rows = evalRows(before, after);
  const reasons: string[] = [];
  if (after && before) {
    if (after.facts_lost > before.facts_lost) reasons.push(`фактов потеряно ${before.facts_lost} → ${after.facts_lost}`);
    if (after.facts_distorted > before.facts_distorted) reasons.push(`фактов искажено ${before.facts_distorted} → ${after.facts_distorted}`);
    if (after.meaning !== null && before.meaning !== null && before.meaning - after.meaning >= MEANING_DROP_RED)
      reasons.push(`смысл ${before.meaning.toFixed(1)} → ${after.meaning.toFixed(1)}`);
  }
  if (after?.golden?.facts_red) reasons.push(`золотой набор: потеряны факты правки носителя в ${after.golden.facts_red} абз.`);
  return { red: reasons.length > 0, reasons, better: rows.filter((r) => r.tone === "better").length, worse: rows.filter((r) => r.tone === "worse").length };
}

/**
 * Место под флаг quality_automerge (§5.5: «только если лучше везде и 0 🔴»). Сейчас не вызывается: решение Данила
 * 28.11 — одобряет всегда человек. Когда решат включать — флаг в lib/flags/registry.ts + вызов в workflow eval.
 */
export const AUTOMERGE_FLAG = "quality_automerge";
export function automergeEligible(before: PairEval | null, after: PairEval | null): boolean {
  if (!before || !after || after.mock || after.errors) return false;
  const v = evalVerdict(before, after);
  const g = after.golden;
  return !v.red && v.worse === 0 && v.better > 0 && (!g || (g.farther === 0 && g.facts_red === 0));
}

// ---------------- можно ли одобрить ----------------

export interface PrState {
  state: "open" | "closed";
  merged: boolean;
  draft: boolean;
  head_sha: string;
  /** null — GitHub ещё считает */
  mergeable: boolean | null;
}

export interface CheckState {
  name: string;
  status: string;
  conclusion: string | null;
}

/** Обязательные проверки (ruleset main) + eval. */
export const REQUIRED_CHECKS = ["ci", "e2e", "flag-line"] as const;

/** Последняя проверка с таким именем (перезапуски). */
export function latestCheck(checks: readonly CheckState[], name: string): CheckState | undefined {
  return [...checks].reverse().find((c) => c.name === name) ?? checks.find((c) => c.name === name);
}

export type Gate = { ok: true } | { ok: false; reason: string };

export function approvalGate(o: {
  status: string;
  prNumber: number | null;
  hasToken: boolean;
  pr: PrState | null;
  checks: readonly CheckState[] | null;
  before: PairEval | null;
  after: PairEval | null;
}): Gate {
  const no = (reason: string): Gate => ({ ok: false, reason });
  if (o.status === "approved") return no("Уже одобрено и слито.");
  if (o.status === "rejected") return no("Предложение отклонено.");
  if (!o.prNumber) return no("PR ещё не открыт.");
  if (!o.hasToken) return no("Нет токена для слияния: QUALITY_MERGE_TOKEN в Vercel Env (инструкция — в issue про токен).");
  if (!o.pr) return no("GitHub не ответил — обновите страницу.");
  if (o.pr.merged) return no("PR уже слит.");
  if (o.pr.state !== "open") return no("PR закрыт.");
  if (o.pr.draft) return no("PR — черновик.");
  if (!o.checks) return no("Не удалось прочитать проверки PR.");
  for (const name of [...REQUIRED_CHECKS, "eval"]) {
    const c = latestCheck(o.checks, name);
    if (!c)
      return no(
        name === "eval"
          ? "Нет проверки eval на последнем коммите."
          : `Нет проверки ${name}: PR открыт токеном Actions — закройте и снова откройте PR (или секрет QUALITY_BOT_TOKEN).`,
      );
    if (c.status !== "completed") return no(`Проверка ${name} ещё идёт.`);
    if (c.conclusion !== "success") return no(`Проверка ${name} не зелёная (${c.conclusion ?? "нет итога"}).`);
  }
  if (!o.after) return no("eval ещё не записал «до / после» по паре.");
  if (o.after.head_sha && o.after.head_sha !== o.pr.head_sha) return no("eval посчитан для прошлого коммита — дождитесь нового.");
  if (o.after.mock) return no("eval прошёл в mock (нет ключа ИИ) — оценка не показательна.");
  if (o.after.errors) return no(`eval неполный (${o.after.errors} ошибок прогона) — перезапустите eval.`);
  const v = evalVerdict(o.before, o.after);
  if (v.red) return no(`eval 🔴: ${v.reasons.join("; ")}.`);
  if (o.pr.mergeable === false) return no("Конфликт с main — влейте main в ветку.");
  return { ok: true };
}

// ---------------- тексты бота ----------------

const reviewsWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "отзыву" : "отзывам");

function evalTail(before: PairEval | null, after: PairEval | null): string {
  const parts: string[] = [];
  const b = before?.meaning ?? null;
  const a = after?.meaning ?? null;
  if (a !== null) parts.push(`смысл ${b === null ? "—" : b.toFixed(1)} → ${a.toFixed(1)}`);
  const g = after?.golden;
  if (g && g.total) parts.push(`золотой набор лучше ${g.closer} / хуже ${g.farther}`);
  if (after?.mock) parts.push("mock — не показательно");
  return parts.length ? parts.join(", ") : "без цифр";
}

/** «Пара ru→kk: предложение по 6 отзывам, eval: смысл 4.1 → 4.4, золотой набор лучше 5 / хуже 0» (§5.5) */
export function botReadyText(o: { pair: string; reviews: number; before: PairEval | null; after: PairEval | null }): string {
  const v = evalVerdict(o.before, o.after);
  return `${v.red ? "🔴" : "🧪"} Пара ${pairArrow(o.pair)}: предложение по ${o.reviews} ${reviewsWord(o.reviews)}, eval: ${evalTail(o.before, o.after)}${v.red ? ` · 🔴 ${v.reasons.join("; ")}` : ""}`;
}

export function botDecisionText(o: { pair: string; pr: number | null; merged: boolean; reason?: string | null; before: PairEval | null; after: PairEval | null }): string {
  const pr = o.pr ? ` (PR #${o.pr})` : "";
  if (o.merged) return `✅ Пара ${pairArrow(o.pair)}: предложение одобрено и слито${pr}, eval: ${evalTail(o.before, o.after)}`;
  return `✖️ Пара ${pairArrow(o.pair)}: предложение отклонено${pr}${o.reason ? `: ${o.reason}` : ""}`;
}

/** Ссылка «Открыть» — вкладка «Изменения» на staging (контур качества живёт там). */
export const changesUrl = (base: string, id: string) => `${base.replace(/\/+$/, "")}/admin/quality/changes?id=${encodeURIComponent(id)}#p-${id.slice(0, 8)}`;

// ---------------- комментарий в PR ----------------

/** Блок «Контур качества» в комментарий eval: было / стало по паре + куда идти. */
export function prCommentBlock(o: { before: PairEval | null; after: PairEval; proposalId: string | null; url: string | null }): string {
  const rows = evalRows(o.before, o.after).filter((r) => r.before !== null || r.after !== null);
  const mark = (t: RowTone) => (t === "better" ? "🟢" : t === "worse" ? "🟡" : t === "same" ? "=" : "");
  const v = evalVerdict(o.before, o.after);
  const g = o.after.golden;
  const out = [
    "",
    `#### 🧭 Контур качества (#355): ${pairArrow(o.after.pair)} — только персонажи пары (${o.after.personas.join(", ") || "—"}) и золотой набор пары`,
    "",
    "| Метрика | Было | Стало | |",
    "| --- | --- | --- | --- |",
    ...rows.map((r) => `| ${r.label} | ${fmtMetric(r.before, r.score)} | ${fmtMetric(r.after, r.score)} | ${mark(r.tone)} |`),
    `| Золотой набор (ближе к правке носителя) | — | ${g && g.total ? `лучше ${g.closer} / хуже ${g.farther} / как было ${g.same}${g.facts_red ? ` · 🔴 факты ${g.facts_red}` : ""}` : "не проверено"} | |`,
    "",
    v.red ? `🔴 **Одобрить нельзя:** ${v.reasons.join("; ")}.` : `Итог: лучше ${v.better}, хуже ${v.worse}${o.after.mock ? " · mock — не показательно" : ""}.`,
  ];
  if (o.proposalId) out.push(`Предложение \`quality_proposals.${o.proposalId}\` → статус «eval готов»${o.url ? ` · [вкладка «Изменения»](${o.url})` : ""}. Слияние — только кнопкой «Одобрить» (человек).`);
  else out.push("⚠️ Строка quality_proposals для этой ветки не найдена (staging) — «до / после» в админку не записано.");
  return out.join("\n") + "\n";
}
