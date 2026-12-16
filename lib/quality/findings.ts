// #354 (v2 Q3, docs/v2/QUALITY_LOOP.md §2, §5.2): находки разбора отзывов — типы и чистая логика.
// Отзыв проверяющего (/review 2.0, таблицы review_*) → «единица разбора» (текст ссылки: правки абзацев, фокус-слова,
// оценки, комментарий) → шаг ИИ quality_analyze → находки по компонентам. Дубли сливаются: по duplicate_of из ответа
// модели и по отпечатку (компонент + «неверно → верно»). count — в скольких текстах нашли (не сколько раз разбирали).
// Без server-only: тот же код у /admin/quality, /api/cron/quality-digest, scripts/quality-propose.ts и тестов.
import type { AiOutput } from "@/lib/ai/types";
import { REASON_RU, readMarks } from "./marks";

/** Компоненты перевода: их называет модель разбора, по ним группирует вкладка «Находки», их правит quality-propose. */
export const FINDING_COMPONENTS = ["prompt", "glossary", "check_rule", "names", "model_route"] as const;
export type TranslationComponent = (typeof FINDING_COMPONENTS)[number];
/**
 * #477: находка про БАНК — носитель отметил «непонятен оригинал» (текст банка плохой, а не перевод). Одна на текст
 * ссылки, отпечаток `bank:<review_items.id>`. В разбор перевода, «Находки» и предложения (PR) не идёт: решается в
 * «Что сделать сейчас» → «Банк» («Текст в архив» / «Оставить»), решение — в самой находке.
 */
export const BANK_COMPONENT = "bank" as const;
/**
 * Л1e (флаг review_v2): находки проверки носителями v2 — слой языка, а не перевод. phrase_text — текст фразы (вопрос банка,
 * фраза движка), voice — как звучит (ударение, произношение, интонация, темп), ui_string — строка словаря интерфейса.
 * Без ИИ: одна находка на карточку и правку (отпечаток «компонент:ref → правка»); в предложения quality-propose не идут —
 * решения принимает Данил (экран «Решения» — Н2).
 */
export const REVIEW_V2_COMPONENTS = ["phrase_text", "voice", "ui_string"] as const;
export type ReviewV2Component = (typeof REVIEW_V2_COMPONENTS)[number];
export const isReviewV2Component = (c: string): c is ReviewV2Component => (REVIEW_V2_COMPONENTS as readonly string[]).includes(c);
export type FindingComponent = TranslationComponent | typeof BANK_COMPONENT | ReviewV2Component;

export const COMPONENT_RU: Record<FindingComponent, string> = {
  prompt: "Промпт перевода",
  glossary: "Глоссарий",
  check_rule: "Правило проверки",
  names: "Словарь имён",
  model_route: "Модель",
  bank: "Банк текстов",
  phrase_text: "Текст фразы",
  voice: "Голос фразы",
  ui_string: "Строка интерфейса",
};

/** Куда уходит правка компонента (для подписи в «Находках»). Маршруты моделей и код — только issue, не патч. */
export const COMPONENT_WHERE: Record<FindingComponent, string> = {
  prompt: "prompts/translate.<язык>.md",
  glossary: "content/packs/* (+ строка в промпте)",
  check_rule: "eval/kk-check.ts · eval/kr-check.ts",
  names: "промпт перевода + золотой набор",
  model_route: "только issue",
  bank: "/admin/quality/bank — текст в архив или оставить",
  phrase_text: "lib/interview/phrases/catalog.ts (фраза движка) · content/packs/* (вопрос банка)",
  voice: "студийная библиотека голоса (/admin/voice) · lib/voice/pronounce.ts",
  ui_string: "lib/i18n/dict/<язык>/<раздел>.ts",
};

export const SEVERITIES = ["minor", "major", "critical"] as const;
export type FindingSeverity = (typeof SEVERITIES)[number];
export const SEVERITY_RU: Record<FindingSeverity, string> = { minor: "мелочь", major: "важно", critical: "критично" };
export const severityRank = (s: FindingSeverity) => SEVERITIES.indexOf(s);

// new — ждёт решения; accepted (#477) — «Принять»: ждёт предложения (PR), раньше это было new + fix.decision;
// proposed — в предложении (proposal_id); dismissed — скрыта / отклонена / (банк) решена.
export type FindingStatus = "new" | "accepted" | "proposed" | "dismissed";
/** Открытые: ещё не в предложении и не скрыты. Везде, где раньше спрашивали только new. */
export const OPEN_STATUSES: FindingStatus[] = ["new", "accepted"];
/** Живые: открытые + в предложении — цели слияния дублей, держат карточку банка от автоархива. */
export const LIVE_STATUSES: FindingStatus[] = ["new", "accepted", "proposed"];
export const isOpen = (f: { status: FindingStatus }) => f.status === "new" || f.status === "accepted";
/**
 * #388 (решение Данила 28.11): «Отклонить» во вкладке «Изменения» — две кнопки, что делать с находками предложения:
 * «Находки неверные → скрыть» (dismissed) или «Правка неудачная → вернуть в новые» (new, без ссылки на предложение —
 * во вкладке «Находки» их снова можно предложить).
 */
export type RejectFindings = "dismiss" | "reopen";
export const isRejectFindings = (v: unknown): v is RejectFindings => v === "dismiss" || v === "reopen";
export function rejectedFindingsPatch(choice: RejectFindings): { status: FindingStatus; proposal_id?: null } {
  return choice === "dismiss" ? { status: "dismissed" } : { status: "new", proposal_id: null };
}

/**
 * #397: находки «proposed», чьё предложение уже отклонено (PR quality/* закрыт в GitHub без слияния, не через админку)
 * или пропало, — застряли: во вкладке «Находки» их не предложить снова, а новые отзывы сливаются в них. Такие — в новые.
 */
export function stuckFindingIds(
  findings: readonly Pick<QualityFinding, "id" | "status" | "proposal_id">[],
  proposals: readonly Pick<QualityProposal, "id" | "status">[],
): string[] {
  const status = new Map(proposals.map((p) => [p.id, p.status]));
  return findings.filter((f) => f.status === "proposed" && (!f.proposal_id || status.get(f.proposal_id) === "rejected" || !status.has(f.proposal_id))).map((f) => f.id);
}

export type ProposalStatus = "draft" | "eval" | "ready" | "approved" | "rejected";
export const PROPOSAL_RU: Record<ProposalStatus, string> = {
  draft: "строится",
  eval: "ждёт eval",
  ready: "eval готов",
  approved: "одобрено",
  rejected: "отклонено",
};

/** Сколько находок одного компонента в паре запускают quality-propose сами (§5.3, «≥ N»). */
export const AUTO_PROPOSE_MIN = 3;

export type FixKind = "prompt_rule" | "glossary" | "check_rule" | "name" | "route" | "none";
export interface FindingFix {
  kind: FixKind;
  rule: string;
  src: string;
  wrong: string;
  right: string;
  /** #465: решение человека — так хранилось до #477 (без миграции). Новые решения — в колонке quality_findings.decision. */
  decision?: FindingDecision;
}
export const EMPTY_FIX: FindingFix = { kind: "none", rule: "", src: "", wrong: "", right: "" };

// ---------------- #465 решение Данила по находке (вариант B) ----------------
// Автопорога «≥ 3» больше нет: предложение (PR) собирается только из ПРИНЯТЫХ человеком находок. Решение хранится в
// колонке quality_findings.decision (#477; до миграции — в fix.decision, читаем оба места): accepted — «Принять»
// (status accepted, ждёт предложения); second — «Спросить второго носителя» (new; слово попадает в режим «слова»
// следующей ссылки); «Отклонить» = dismissed. У находки про банк: accepted — «Текст в архив», rejected — «Оставить».
export type DecisionVerdict = "accepted" | "second" | "rejected";
export interface FindingDecision {
  verdict: DecisionVerdict;
  at: string;
  note?: string;
}
export const DECISION_RU: Record<DecisionVerdict, string> = { accepted: "принято", second: "спросить второго носителя", rejected: "отклонено" };

function parseDecision(d: unknown): FindingDecision | null {
  if (!d || typeof d !== "object") return null;
  const x = d as Partial<FindingDecision>;
  if (x.verdict !== "accepted" && x.verdict !== "second" && x.verdict !== "rejected") return null;
  return { verdict: x.verdict, at: typeof x.at === "string" ? x.at : "", ...(typeof x.note === "string" && x.note ? { note: x.note } : {}) };
}

/** Решение по находке: колонка decision (#477), иначе прежнее место — fix.decision (строки и код до миграции). */
export function decisionOf(f: { decision?: unknown; fix?: unknown }): FindingDecision | null {
  return parseDecision(f.decision) ?? parseDecision((f.fix as { decision?: unknown } | null | undefined)?.decision);
}

/** Принята и ждёт предложения: status accepted, либо по-старому — new с решением «принято». В предложении — уже нет. */
export const isAccepted = (f: { decision?: unknown; fix?: unknown; status?: string }) =>
  f.status === "accepted" || ((f.status === undefined || f.status === "new") && decisionOf(f)?.verdict === "accepted");

export type DecisionPatch = { fix: FindingFix; status: FindingStatus; decision: FindingDecision | null };

const withoutDecision = (fix: FindingFix): FindingFix => {
  const { decision: _old, ...rest } = fix;
  void _old;
  return rest;
};

/** Что записать в находку при решении: колонка decision, статус; из fix прежняя копия решения убирается. */
export function decide(f: Pick<QualityFinding, "fix">, verdict: DecisionVerdict, at: string, note?: string): DecisionPatch {
  const decision: FindingDecision = { verdict, at, ...(note?.trim() ? { note: note.trim().slice(0, 300) } : {}) };
  return { fix: withoutDecision(f.fix), decision, status: verdict === "rejected" ? "dismissed" : verdict === "accepted" ? "accepted" : "new" };
}

/** «Вернуть к решению»: решения нет нигде (ни в колонке, ни в fix), находка снова новая. */
export function undecide(f: Pick<QualityFinding, "fix">): DecisionPatch {
  return { fix: withoutDecision(f.fix), decision: null, status: "new" };
}

/**
 * Та же запись в виде «до миграции #477» — для базы, где ещё нет колонки decision и статуса accepted (код выложен, а
 * workflow migrate ещё не дошёл): решение — в fix.decision, «принято» — status new.
 */
export function legacyDecisionShape<T extends { fix?: FindingFix; status?: FindingStatus; decision?: FindingDecision | null }>(patch: T): Omit<T, "decision"> {
  const { decision, ...rest } = patch;
  const out = rest as Omit<T, "decision"> & { fix?: FindingFix; status?: FindingStatus };
  if (decision !== undefined && out.fix) out.fix = decision ? { ...withoutDecision(out.fix), decision } : withoutDecision(out.fix);
  if (out.status === "accepted") out.status = "new";
  return out;
}

/** Находки, ждущие решения Данила: новые, без решения («спросить второго» — ждут второго носителя, не Данила). */
export const needsDecision = (f: Pick<QualityFinding, "status" | "fix" | "proposal_id"> & { decision?: unknown; component?: FindingComponent }) =>
  f.status === "new" && !f.proposal_id && f.component !== BANK_COMPONENT && !decisionOf(f);

/** Доказательство «было → правка носителя». edit — абзац; term — фокус-слово; note — только слова модели разбора. */
export interface FindingEvidence {
  kind: "edit" | "term" | "note";
  before: string;
  after: string;
  note?: string;
  /** Абзац оригинала (для правки абзаца) — нужен золотому набору */
  source?: string;
  paragraph?: number;
  item_id: string;
  link_id: string;
  feedback_id: string | null;
  /** Инициалы проверяющего («А. К.») */
  reviewer: string;
  reviewed_at: string;
  title?: string | null;
  persona?: string;
  prompt_version?: string | null;
}

export interface QualityFinding {
  id: string;
  feedback_id: string | null;
  feedback_ids: string[];
  item_ids: string[];
  link_ids: string[];
  pair: string;
  component: FindingComponent;
  severity: FindingSeverity;
  summary: string;
  evidence: FindingEvidence[];
  fix: FindingFix;
  /** #477: решение человека (колонка). undefined / null — решения нет или оно ещё в fix.decision (до миграции). */
  decision?: FindingDecision | null;
  fingerprint: string;
  count: number;
  status: FindingStatus;
  proposal_id: string | null;
  digest_id: string | null;
  created_at: string;
  updated_at: string;
}

export type FindingDraft = Omit<QualityFinding, "id" | "created_at" | "updated_at" | "status" | "proposal_id">;

/** Контракт с Q4 (#355): Q3 создаёт (draft → eval), Q4 читает и меняет status / eval_* / reject_reason. */
export interface QualityProposal {
  id: string;
  pair: string;
  findings: string[];
  components: string[];
  branch: string | null;
  pr_number: number | null;
  pr_url: string | null;
  files: string[];
  issues: number[];
  summary: string;
  eval_before: unknown;
  eval_after: unknown;
  status: ProposalStatus;
  reject_reason: string | null;
  trigger: string;
  run_id: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface QualityDigest {
  id: string;
  trigger: string;
  status: "running" | "ok" | "partial" | "budget" | "idle" | "error";
  items_seen: number;
  items_analyzed: number;
  findings_new: number;
  findings_merged: number;
  calls: number;
  cost_usd: number;
  proposed: { pair: string; component: string; count: number }[];
  error: string | null;
  started_at: string;
  finished_at: string | null;
}

// ---------------- единица разбора: текст ссылки с отзывом ----------------

export interface RawFeedback {
  id: string;
  paragraph: number;
  edited_text: string | null;
  ratings: Record<string, unknown> | null;
  comment: string | null;
  skipped: boolean | null;
  /** Оценки фокус-слов ("0", "1"…) и #465 отметки носителя под ключом "$" (lib/quality/marks.ts) */
  terms: Record<string, { ok?: boolean | null; fix?: string | null }> | null;
  updated_at: string;
}
export interface RawUnit {
  link: { id: string; pair: string; reviewer_label: string };
  item: {
    id: string;
    kind?: string | null;
    title: string | null;
    source_text: string;
    model_text: string;
    persona: string;
    prompt_version: string | null;
    focus_terms: { term: string; hint?: string }[] | null;
  };
  feedback: RawFeedback[];
}

export interface ReviewUnit {
  item_id: string;
  link_id: string;
  pair: string;
  reviewer: string;
  title: string;
  persona: string;
  prompt_version: string | null;
  source: string;
  model: string;
  edits: { paragraph: number; source: string; before: string; after: string; feedback_id: string; at: string }[];
  terms: { term: string; hint: string; fix: string; feedback_id: string; at: string }[];
  ratings: Record<string, number>;
  comment: string;
  /** Отзыв на весь текст (paragraph = -1) — первый feedback_id находки, если правок нет */
  whole_id: string | null;
  /** Последняя отметка отзывов текста — по ней разбор понимает, что отзыв изменился */
  feedback_at: string;
}

export const paragraphsOf = (text: string) =>
  text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Последняя отметка отзывов текста (ISO) или null — отзыва нет. */
export function feedbackAt(fb: readonly RawFeedback[]): string | null {
  return fb.reduce<string | null>((m, f) => (!m || f.updated_at > m ? f.updated_at : m), null);
}

/**
 * Текст ссылки → что разбирать. null — разбирать нечего: нет настоящих правок, нет «неверно» у фокус-слов и нет
 * комментария (одни хорошие оценки или «пропустить») — такой текст отмечается разобранным без вызова ИИ.
 */
export function buildUnit(raw: RawUnit): ReviewUnit | null {
  if (raw.item.kind === "question") return null; // вопросы банка переводит не translate — промпты перевода тут ни при чём
  const fb = raw.feedback;
  const at = feedbackAt(fb);
  if (!at) return null;
  const src = paragraphsOf(raw.item.source_text);
  const tgt = paragraphsOf(raw.item.model_text);
  const edits: ReviewUnit["edits"] = [];
  const terms: ReviewUnit["terms"] = [];
  for (const f of fb) {
    if (f.paragraph < 0) continue;
    // #465: правки слов с причиной — ещё и отдельными «словами» (term → fix, причина в подсказке)
    const marks = readMarks(f.terms, f.paragraph);
    for (const e of marks.edits ?? [])
      terms.push({ term: e.from, hint: `причина носителя: ${REASON_RU[e.reason]} · абзац ${f.paragraph + 1}`, fix: e.to, feedback_id: f.id, at: f.updated_at });
    if (!f.edited_text) continue;
    const before = tgt[f.paragraph] ?? "";
    if (squash(before) === squash(f.edited_text)) continue;
    edits.push({ paragraph: f.paragraph, source: src[f.paragraph] ?? "", before, after: f.edited_text.trim(), feedback_id: f.id, at: f.updated_at });
  }
  edits.sort((a, b) => a.paragraph - b.paragraph);
  const whole = fb.find((f) => f.paragraph === -1) ?? null;
  const focus = Array.isArray(raw.item.focus_terms) ? raw.item.focus_terms : [];
  if (whole?.terms && typeof whole.terms === "object")
    for (const [k, v] of Object.entries(whole.terms)) {
      const t = focus[Number(k)];
      if (!t || !v || v.ok !== false) continue;
      terms.push({ term: t.term, hint: t.hint ?? "", fix: (v.fix ?? "").trim(), feedback_id: whole.id, at: whole.updated_at });
    }
  const ratings: Record<string, number> = {};
  for (const [k, v] of Object.entries(whole?.ratings ?? {})) if (typeof v === "number" && v >= 1 && v <= 5) ratings[k] = v;
  const comment = (whole?.comment ?? "").trim();
  if (!edits.length && !terms.length && !comment) return null;
  return {
    item_id: raw.item.id,
    link_id: raw.link.id,
    pair: raw.link.pair,
    reviewer: raw.link.reviewer_label,
    title: raw.item.title ?? "",
    persona: raw.item.persona,
    prompt_version: raw.item.prompt_version,
    source: raw.item.source_text,
    model: raw.item.model_text,
    edits,
    terms,
    ratings,
    comment,
    whole_id: whole?.id ?? null,
    feedback_at: at,
  };
}

/** Вход шага quality_analyze для пачки единиц одной пары; ref = i0, i1… */
export function analyzeInput(units: readonly ReviewUnit[], known: readonly Pick<QualityFinding, "id" | "component" | "summary">[]) {
  return {
    pair: units[0]!.pair,
    items: units.map((u, i) => ({
      ref: `i${i}`,
      title: u.title.slice(0, 200),
      source: u.source.slice(0, 6000),
      model: u.model.slice(0, 6000),
      edits: u.edits.slice(0, 20).map((e) => ({ paragraph: e.paragraph, source: e.source.slice(0, 2000), before: e.before.slice(0, 2000), after: e.after.slice(0, 2000) })),
      terms: u.terms.slice(0, 8).map((t) => ({ term: t.term.slice(0, 80), hint: t.hint.slice(0, 120), fix: t.fix.slice(0, 120) })),
      ratings: u.ratings,
      comment: u.comment.slice(0, 2000),
    })),
    known: known.slice(0, 40).map((k) => ({ id: k.id, component: k.component, summary: k.summary.slice(0, 400) })),
  };
}

// ---------------- ответ модели → черновики находок ----------------

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[«»"'`.,!?;:()[\]{}—–-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Ключ слияния дублей: компонент + «неверно → верно»; без примера — слово оригинала и начало описания. */
export function fingerprint(component: FindingComponent, fix: Pick<FindingFix, "src" | "wrong" | "right">, summary: string): string {
  const w = norm(fix.wrong);
  const r = norm(fix.right);
  if (w || r) return `${component}:${w}→${r}`.slice(0, 300);
  return `${component}:${norm(fix.src)}:${norm(summary).slice(0, 80)}`.slice(0, 300);
}

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Доказательства находки — из самого отзыва (полные абзацы, id отзыва); слова модели разбора — если ничего не совпало. */
export function evidenceFor(unit: ReviewUnit, ai: { before: string; after: string; note: string }[], fix: FindingFix): FindingEvidence[] {
  const base = { item_id: unit.item_id, link_id: unit.link_id, reviewer: unit.reviewer, title: unit.title || null, persona: unit.persona, prompt_version: unit.prompt_version };
  const hits = (hay: string, needle: string) => {
    const n = squash(needle);
    return n.length >= 2 && squash(hay).includes(n.slice(0, 60));
  };
  const out: FindingEvidence[] = [];
  for (const e of unit.edits) {
    const byAi = ai.some((a) => (a.before && hits(e.before, a.before)) || (a.after && hits(e.after, a.after)));
    const byFix = Boolean(fix.wrong && fix.right && hits(e.before, fix.wrong) && hits(e.after, fix.right));
    if (byAi || byFix)
      out.push({ ...base, kind: "edit", before: e.before, after: e.after, source: e.source, paragraph: e.paragraph, feedback_id: e.feedback_id, reviewed_at: e.at });
  }
  for (const t of unit.terms) {
    const byAi = ai.some((a) => squash(a.before) === squash(t.term) || (a.after && squash(a.after) === squash(t.fix)));
    if (byAi || (fix.wrong && squash(fix.wrong) === squash(t.term)))
      out.push({ ...base, kind: "term", before: t.term, after: t.fix, note: t.hint, feedback_id: t.feedback_id, reviewed_at: t.at });
  }
  if (!out.length)
    for (const a of ai.slice(0, 3))
      if (a.before || a.after) out.push({ ...base, kind: "note", before: clip(a.before, 600), after: clip(a.after, 600), note: a.note || undefined, feedback_id: unit.whole_id, reviewed_at: unit.feedback_at });
  return out.slice(0, 8);
}

/** Ответ quality_analyze → черновики находок (по ref — к своему тексту). Неизвестный ref — пропускаем. */
export function draftsFrom(units: readonly ReviewUnit[], out: AiOutput<"quality_analyze">, digestId: string | null): { draft: FindingDraft; duplicateOf: string | null }[] {
  const byRef = new Map(units.map((u, i) => [`i${i}`, u]));
  const res: { draft: FindingDraft; duplicateOf: string | null }[] = [];
  for (const f of out.findings) {
    const u = byRef.get(f.item);
    if (!u) continue;
    const fix: FindingFix = { ...EMPTY_FIX, ...f.fix };
    const evidence = evidenceFor(u, f.evidence, fix);
    const fbIds = [...new Set(evidence.map((e) => e.feedback_id).filter((x): x is string => Boolean(x)))];
    const first = fbIds[0] ?? u.edits[0]?.feedback_id ?? u.whole_id;
    res.push({
      duplicateOf: f.duplicate_of,
      draft: {
        feedback_id: first ?? null,
        feedback_ids: fbIds.length ? fbIds : first ? [first] : [],
        item_ids: [u.item_id],
        link_ids: [u.link_id],
        pair: u.pair,
        component: f.component,
        severity: f.severity,
        summary: clip(f.summary.trim(), 400),
        evidence,
        fix,
        fingerprint: fingerprint(f.component, fix, f.summary),
        count: 1,
        digest_id: digestId,
      },
    });
  }
  return res;
}

const union = <T>(a: readonly T[], b: readonly T[]) => [...new Set([...a, ...b])];

function evKey(e: FindingEvidence) {
  return `${e.item_id}|${e.paragraph ?? ""}|${squash(e.before)}|${squash(e.after)}`;
}

/** Слить черновик в находку: тексты, ссылки, отзывы — объединением; важность — наибольшая; count — число текстов. */
export function mergeInto<T extends Omit<FindingDraft, "digest_id"> & { digest_id?: string | null }>(base: T, add: FindingDraft): T {
  const seen = new Set(base.evidence.map(evKey));
  const evidence = [...base.evidence];
  for (const e of add.evidence) {
    if (seen.has(evKey(e))) continue;
    seen.add(evKey(e));
    evidence.push(e);
  }
  const item_ids = union(base.item_ids, add.item_ids);
  return {
    ...base,
    feedback_ids: union(base.feedback_ids, add.feedback_ids),
    item_ids,
    link_ids: union(base.link_ids, add.link_ids),
    severity: severityRank(add.severity) > severityRank(base.severity) ? add.severity : base.severity,
    evidence: evidence.slice(-8),
    // правило / пример из более свежего разбора — если в старой находке его не было; решение человека не теряем (#465)
    fix: base.fix.kind === "none" && add.fix.kind !== "none" ? { ...add.fix, ...(base.fix.decision ? { decision: base.fix.decision } : {}) } : base.fix,
    count: Math.max(1, item_ids.length),
  };
}

export interface MergePlan {
  create: FindingDraft[];
  update: { id: string; patch: Omit<FindingDraft, "digest_id"> }[];
}

/**
 * Дубли: (1) duplicate_of — id существующей находки той же пары и компонента; (2) тот же отпечаток, что у существующей
 * (кроме скрытых — их не воскрешаем, но и новую не плодим); (3) одинаковые отпечатки внутри пачки — одной находкой.
 */
export function planMerge(existing: readonly QualityFinding[], incoming: readonly { draft: FindingDraft; duplicateOf: string | null }[]): MergePlan {
  const byId = new Map(existing.map((f) => [f.id, f]));
  const byFp = new Map(existing.map((f) => [`${f.pair}|${f.fingerprint}`, f]));
  const touched = new Map<string, QualityFinding>();
  const created = new Map<string, FindingDraft>();
  for (const { draft, duplicateOf } of incoming) {
    const dup = duplicateOf ? byId.get(duplicateOf) : undefined;
    const target = (dup && dup.pair === draft.pair && dup.component === draft.component ? dup : undefined) ?? byFp.get(`${draft.pair}|${draft.fingerprint}`);
    if (target) {
      const cur = touched.get(target.id) ?? target;
      touched.set(target.id, mergeInto(cur, draft));
      continue;
    }
    const k = `${draft.pair}|${draft.fingerprint}`;
    const prev = created.get(k);
    created.set(k, prev ? mergeInto(prev, draft) : draft);
  }
  return {
    create: [...created.values()],
    update: [...touched.values()].map((f) => {
      const { id, created_at: _c, updated_at: _u, status: _s, proposal_id: _p, digest_id: _d, ...patch } = f;
      void _c;
      void _u;
      void _s;
      void _p;
      void _d;
      return { id, patch };
    }),
  };
}

// ---------------- «Находки»: по компонентам ----------------

/**
 * Короткий пример «было → стало» для длинного абзаца: только изменённые слова и до `ctx` слов вокруг («…» по краям).
 * Короткие (≤ max символов) — целиком.
 */
export function diffExcerpt(before: string, after: string, ctx = 5, max = 160): { before: string; after: string } {
  if (before.length <= max && after.length <= max) return { before, after };
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0;
  while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const from = Math.max(0, i - ctx);
  const cut = (w: string[], end: number) => {
    const to = Math.min(w.length, end + ctx);
    return `${from > 0 ? "… " : ""}${w.slice(from, to).join(" ")}${to < w.length ? " …" : ""}`;
  };
  return { before: cut(a, a.length - j), after: cut(b, b.length - j) };
}

export interface ComponentGroup {
  component: FindingComponent;
  findings: QualityFinding[];
  /** Сколько раз нашли (сумма count) */
  hits: number;
  open: number;
  worst: FindingSeverity | null;
}

export function groupByComponent(findings: readonly QualityFinding[]): ComponentGroup[] {
  return FINDING_COMPONENTS.map((component) => {
    const fs = findings
      .filter((f) => f.component === component)
      .sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || b.count - a.count || b.updated_at.localeCompare(a.updated_at));
    const open = fs.filter(isOpen);
    const worst = open.reduce<FindingSeverity | null>((m, f) => (!m || severityRank(f.severity) > severityRank(m) ? f.severity : m), null);
    return { component, findings: fs, hits: fs.reduce((s, f) => s + f.count, 0), open: open.length, worst };
  });
}

/** Группы (пара, компонент), где новых находок ≥ min — их quality-propose запускает сам. */
export function autoProposeGroups(findings: readonly QualityFinding[], min = AUTO_PROPOSE_MIN): { pair: string; component: FindingComponent; count: number }[] {
  const m = new Map<string, { pair: string; component: FindingComponent; count: number }>();
  for (const f of findings) {
    if (f.status !== "new") continue;
    const k = `${f.pair}|${f.component}`;
    const g = m.get(k) ?? { pair: f.pair, component: f.component, count: 0 };
    g.count += 1;
    m.set(k, g);
  }
  return [...m.values()].filter((g) => g.count >= min);
}

/** Компонент перевода (банк сюда не входит: его нет ни в ответе модели разбора, ни в quality-propose). */
export function isFindingComponent(v: unknown): v is TranslationComponent {
  return typeof v === "string" && (FINDING_COMPONENTS as readonly string[]).includes(v);
}
