// Л2e (#1306, флаг review_v2): «Языки» в админке — чистая логика без сервера (страницы и тесты).
// Матрица «6 языков × слои» (ТР4: + tr), лестница языка (Л2b-1: off → eval → review → pilot → on), ворота «Книга · <язык>»,
// «Решения» (безопасные правки), сигналы прода → кандидаты в карточки, итог награды носителю.
// Решения 16.12: все решения по языкам — Данил в админке; админка не раздувается: обзор → список → карточка.
import { langGate, shareText, type WinShare } from "@/lib/book/lang-gate";
import type { ReviewTaskLang } from "@/lib/types";
import { REVIEW_TASK_LANGS } from "@/lib/types";

export const LANGS: readonly ReviewTaskLang[] = REVIEW_TASK_LANGS;
export const LANG_RU: Readonly<Record<ReviewTaskLang, string>> = {
  ru: "Русский",
  kk: "Казахский",
  ko: "Корейский",
  en: "Английский",
  uk: "Украинский",
  tr: "Турецкий",
};

export const LAYERS = ["ui", "phrases", "voice", "asr", "book", "story_book"] as const;
export type Layer = (typeof LAYERS)[number];
export const isLayer = (v: unknown): v is Layer => typeof v === "string" && (LAYERS as readonly string[]).includes(v);
export const isLang = (v: unknown): v is ReviewTaskLang => typeof v === "string" && (LANGS as readonly string[]).includes(v);

export const LAYER_RU: Readonly<Record<Layer, string>> = {
  ui: "Интерфейс",
  phrases: "Вопросы и фразы",
  voice: "Голос",
  asr: "Распознавание",
  book: "Книга",
  story_book: "Книга на языке рассказа",
};

/**
 * Слой с лестницей и воротами (Л2b-1, флаг book_any_lang): книга, собранная на языке рассказа, — карточка «Книга · <язык>».
 * «Книга» (перевод ru → язык) уже работает для kk / ko — у неё проверка носителями и находки, без лестницы.
 */
export const GATED: ReadonlySet<Layer> = new Set<Layer>(["story_book"]);

/** Слой неприменим к языку: книга с русского на русский и «на языке рассказа» для ru (это и есть русская книга). */
export function layerApplies(lang: ReviewTaskLang, layer: Layer): boolean {
  if (lang === "ru" && (layer === "book" || layer === "story_book")) return false;
  return true;
}

// ---------------- лестница языка ----------------

export const STAGES = ["off", "eval", "review", "pilot", "on"] as const;
export type Stage = (typeof STAGES)[number];
export const isStage = (v: unknown): v is Stage => typeof v === "string" && (STAGES as readonly string[]).includes(v);
export const STAGE_RU: Readonly<Record<Stage, string>> = {
  off: "выключен",
  eval: "проверки",
  review: "носители",
  pilot: "проба на части семей",
  on: "для всех",
};

export function nextStage(s: Stage): Stage | null {
  const i = STAGES.indexOf(s);
  return i >= 0 && i < STAGES.length - 1 ? STAGES[i + 1]! : null;
}

/** «Откатить» — на ступень назад (с on — в pilot; с off — некуда). */
export function prevStage(s: Stage): Stage | null {
  const i = STAGES.indexOf(s);
  return i > 0 ? STAGES[i - 1]! : null;
}

/** Ключ ступени: слой и язык. */
export const stageKey = (layer: Layer, lang: ReviewTaskLang) => `${layer}.${lang}`;

export interface StageEntry {
  at: string;
  layer: Layer;
  lang: ReviewTaskLang;
  from: Stage;
  to: Stage;
  /** Кто нажал: вид и короткий id сотрудника (без имён) */
  by: string;
  reason: string;
}

/** Переход разрешён: следующая ступень, «для всех» с пилота или любой откат на ступень ниже. Повтор той же ступени — нет. */
export function canMove(from: Stage, to: Stage): boolean {
  if (from === to) return false;
  const a = STAGES.indexOf(from);
  const b = STAGES.indexOf(to);
  if (b < a) return true;
  return b === a + 1;
}

// ---------------- ворота «Книга · <язык>» ----------------

/** Отчёт Л2b-2 «Языки двумя путями» по одному языку (стабильный формат JSON — контракт с Л2b-2). */
export interface LangEval {
  wins: number;
  ties: number;
  losses: number;
  /** 🔴 по фактам (потери чисел, имён, новые факты) */
  factsRed: number;
  chapters: number;
}
export interface LangReport {
  version: 1;
  at: string;
  /** Коммит, на котором посчитано */
  sha?: string | null;
  langs: Partial<Record<ReviewTaskLang, LangEval>>;
  /** Л5b (#1372): доля побед по всему набору с 95 % интервалом — по ней ворота (lib/book/lang-gate.ts); нет — «мало данных» */
  overall?: WinShare;
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);

/** Разбор отчёта Л2b-2; чужой формат или битый — null (карточка покажет «отчёта ещё нет»). */
export function parseLangReport(raw: unknown): LangReport | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.version !== 1 || typeof r.at !== "string" || !r.langs || typeof r.langs !== "object") return null;
  const langs: LangReport["langs"] = {};
  for (const [k, v] of Object.entries(r.langs as Record<string, unknown>)) {
    if (!isLang(k) || !v || typeof v !== "object") continue;
    const x = v as Record<string, unknown>;
    const e = { wins: num(x.wins), ties: num(x.ties), losses: num(x.losses), factsRed: num(x.factsRed), chapters: num(x.chapters) };
    if (Object.values(e).some((n) => n === null)) continue;
    langs[k] = e as LangEval;
  }
  const o = r.overall as Record<string, unknown> | undefined;
  const share = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1 ? v : null);
  const overall = o && typeof o === "object" && num(o.n) !== null && share(o.share) !== null && share(o.lo) !== null && share(o.hi) !== null ? { n: num(o.n)!, share: share(o.share)!, lo: share(o.lo)!, hi: share(o.hi)! } : null;
  return { version: 1, at: r.at, sha: typeof r.sha === "string" ? r.sha : null, langs, ...(overall ? { overall } : {}) };
}

export type GateState = "ok" | "red" | "wait" | "few";
export interface Gate {
  state: GateState;
  /** Одна строка для карточки */
  line: string;
}

/**
 * eval — Л5b (#1372, решение Данила 17.12): то же правило, что в комментарии eval (lib/book/lang-gate.ts): 0 потерь фактов
 * на языке рассказа и доля побед по всему набору с нижней границей 95 % интервала ≥ 50 %. Проигранная судье глава —
 * замечание в строке, не красный.
 */
export function evalGate(e: LangEval | null | undefined, overall?: WinShare | null): Gate {
  if (!e) return { state: "wait", line: "отчёта проверок ещё нет" };
  const tally = `победы ${e.wins} · ничьи ${e.ties} · поражения ${e.losses}`;
  const g = langGate({ factsLost: e.factsRed, assembled: e.chapters, overall, losses: e.losses });
  const line = [g.state === "fail" ? g.reason : null, tally, g.state === "pass" ? `по набору ${shareText(overall!)}` : g.state === "no-data" ? g.reason : null, g.note ? `⚠️ ${g.note}` : null].filter(Boolean).join(" · ");
  return { state: g.state === "pass" ? "ok" : g.state === "fail" ? "red" : "few", line };
}

/** Носители: «Книга: сравнение» — сколько раз выбрали версию на языке рассказа. Меньше 3 сравнений — мало данных. */
export const REVIEW_MIN = 3;
export function reviewersGate(t: { wins: number; total: number }): Gate {
  const line = `победы ${t.wins} / всего ${t.total}`;
  if (t.total < REVIEW_MIN) return { state: t.total ? "few" : "wait", line: t.total ? `${line} — мало данных` : "сравнений носителями ещё нет" };
  return t.wins * 2 >= t.total ? { state: "ok", line } : { state: "red", line };
}

/** Пилот: только агрегаты; меньше 5 семей — «мало данных» (и никаких цифр по 1–4 семьям — их можно узнать). */
export const PILOT_MIN_FAMILIES = 5;
export interface PilotStats {
  families: number;
  /** Глав пилота (готовых, на языке) */
  chapters: number;
  /** Доля правленых семьёй абзацев на главу, 0…1 (среднее по главам) */
  editedShare: number;
  /** 👍 / 👎 семей по главе. null — оценок главы в продукте пока нет (#1359) */
  up: number | null;
  down: number | null;
}
/** Порог: семьи правят больше 30 % абзацев главы — пилот красный. */
export const PILOT_EDIT_MAX = 0.3;
export function pilotGate(p: PilotStats | null): Gate {
  if (!p || p.families === 0) return { state: "wait", line: "пробы на части семей ещё не было" };
  if (p.families < PILOT_MIN_FAMILIES) return { state: "few", line: "мало данных (меньше 5 семей)" };
  const thumbs = p.up === null || p.down === null ? "👍 / 👎 — оценок пока не собираем" : `👍 ${p.up} / 👎 ${p.down}`;
  const line = `семей ${p.families} · глав ${p.chapters} · правок ${Math.round(p.editedShare * 100)} % абзацев на главу · ${thumbs}`;
  const thumbsRed = p.up !== null && p.down !== null && p.down > p.up;
  return thumbsRed || p.editedShare > PILOT_EDIT_MAX ? { state: "red", line } : { state: "ok", line };
}

/** Агрегаты пилота из счётчиков глав (порт lib/db/langs). Ключ семьи — только для подсчёта, наружу не уходит. */
export function pilotFrom(rows: readonly { family: string; paragraphs: number; edited: number }[]): PilotStats | null {
  const ok = rows.filter((r) => r.paragraphs > 0);
  if (!ok.length) return null;
  const share = ok.reduce((s, r) => s + Math.min(1, r.edited / r.paragraphs), 0) / ok.length;
  return { families: new Set(ok.map((r) => r.family)).size, chapters: ok.length, editedShare: Number(share.toFixed(3)), up: null, down: null };
}

/** Что пилот показывает наружу: при < 5 семей — только «мало данных», без чисел (их можно сопоставить с семьями). */
export function pilotPublic(p: PilotStats | null): PilotStats | null {
  return p && p.families >= PILOT_MIN_FAMILIES ? p : null;
}

// ---------------- клетка матрицы ----------------

export interface CellInput {
  applies: boolean;
  /** Карточек в открытых заданиях без ответа */
  pending: number;
  /** Находок, ждущих решения */
  findings: number;
  /** Проверено карточек (с ответом) */
  reviewed: number;
  /** Ступень (только у слоёв с лестницей) */
  stage: Stage | null;
  /** Ворота следующей ступени зелёные (у слоёв с лестницей) */
  gateOk: boolean;
}

export type CellKind = "na" | "findings" | "pending" | "enable" | "ready" | "idle" | "stage";
export interface Cell {
  kind: CellKind;
  label: string;
  n: number | null;
}

/**
 * Статус и цифра клетки: «находок 3» → «на проверке 12» → «Включить» (пилот, ворота зелёные; на других ступенях — «можно:
 * <следующая>») → «готово ✓» → ступень → «—».
 */
export function cellOf(i: CellInput): Cell {
  if (!i.applies) return { kind: "na", label: "—", n: null };
  if (i.findings > 0) return { kind: "findings", label: `находок ${i.findings}`, n: i.findings };
  if (i.pending > 0) return { kind: "pending", label: `на проверке ${i.pending}`, n: i.pending };
  if (i.stage !== null) {
    if (i.stage === "on") return { kind: "ready", label: "готово ✓", n: null };
    if (i.gateOk) return { kind: "enable", label: i.stage === "pilot" ? "Включить" : `можно: ${STAGE_RU[nextStage(i.stage) ?? i.stage]}`, n: null };
    return { kind: "stage", label: `этап: ${STAGE_RU[i.stage]}`, n: null };
  }
  if (i.reviewed > 0) return { kind: "ready", label: "готово ✓", n: null };
  return { kind: "idle", label: "не начато", n: null };
}

// ---------------- «Решения» ----------------

/** Решение по карточке «Решений». later — «Позже» (только этот экран, ничего не пишет). */
export const DECISION_VERDICTS = ["accept", "reject", "second", "later"] as const;
export type DecisionVerdictUi = (typeof DECISION_VERDICTS)[number];

/** Компоненты находок по слою. */
export const LAYER_COMPONENTS: Readonly<Record<Layer, readonly string[]>> = {
  ui: ["ui_string"],
  phrases: ["phrase_text"],
  voice: ["voice"],
  asr: [],
  book: ["prompt", "glossary", "check_rule", "names", "model_route"],
  story_book: [],
};

export function layerOfComponent(c: string): Layer | null {
  for (const l of LAYERS) if (LAYER_COMPONENTS[l].includes(c)) return l;
  return null;
}

/** Язык находки — по паре «ru-<язык>» (v2) или «ru-ko» / «ru-kk» / «kk-ru» (книга). */
export function langOfFindingPair(pair: string): ReviewTaskLang | null {
  const m = /^([a-z]{2})-([a-z]{2})$/.exec(pair);
  if (!m) return null;
  const to = m[1] === "ru" ? m[2] : m[1];
  return isLang(to) ? to : null;
}

export interface DecisionCardInput {
  component: string;
  /** Правки носителей: link_id и итоговый текст (evidence.after) */
  evidence: readonly { link_id: string; after: string; kind: string }[];
}

/** Сколько разных носителей предложили одну и ту же правку (самую частую). */
export function agreeing(c: DecisionCardInput): number {
  const by = new Map<string, Set<string>>();
  for (const e of c.evidence) {
    const t = e.after.replace(/\s+/g, " ").trim().toLowerCase();
    if (!t && c.component !== "voice") continue;
    const key = c.component === "voice" ? "voice" : t;
    by.set(key, (by.get(key) ?? new Set()).add(e.link_id));
  }
  return Math.max(0, ...[...by.values()].map((s) => s.size));
}

export const SAFE_COMPONENTS: ReadonlySet<string> = new Set(["phrase_text", "ui_string", "voice"]);

/**
 * «Принять все безопасные»: правки текста и голоса, с которыми согласны ≥ 2 носителя, и зелёный eval языка (решение 16.12).
 * Нет отчёта eval — безопасных нет: решает Данил по одной.
 */
export function isSafe(c: DecisionCardInput, evalOk: boolean): boolean {
  return evalOk && SAFE_COMPONENTS.has(c.component) && agreeing(c) >= 2;
}

/** Правка промпта (книга): «Принять» = workflow создаёт PR; сливает его человек кнопкой «Слить в прод». */
export const isPromptComponent = (c: string) => c === "prompt";

/** Итог проверок PR правки промпта: сливать, ждать или вернуть карточку с причиной (красное). */
export type Settle = { kind: "merge" } | { kind: "wait"; reason: string } | { kind: "return"; reason: string };
export function settleOf(gate: { ok: true } | { ok: false; reason: string }): Settle {
  if (gate.ok) return { kind: "merge" };
  const r = gate.reason;
  if (/не зелёная|🔴|неполный|Конфликт|закрыт|отклонено/i.test(r)) return { kind: "return", reason: r };
  return { kind: "wait", reason: r };
}

// ---------------- сигналы прода → кандидаты ----------------

/** Обезличенные сигналы прода по языку (по id вопроса или фразы; без семей). null — данных нет. */
export interface LangSignals {
  lang: ReviewTaskLang;
  /** Доля пропусков вопроса, 0…1 */
  skipShare: number | null;
  /** Доля переспросов услышанного (сверка имени / места) на ответ, 0…1 */
  reaskShare: number | null;
  /** Доля browser (озвучка браузером, а не синтезом) в voice_events, 0…1 */
  browserShare: number | null;
  /** Правок имён семьями в главах на этом языке */
  nameEdits: number | null;
  /** Вопросы / фразы с самой высокой долей пропусков и переспросов (id, без текстов семей) */
  top?: readonly { ref: string; share: number }[];
}

export interface Candidate {
  lang: ReviewTaskLang;
  layer: Layer;
  /** Что предложить: тип задания носителю */
  task: "phrases" | "asr" | "dialog" | "book";
  why: string;
}

export const SIGNAL_LIMITS = { skip: 0.15, reask: 0.1, browser: 0.2, names: 3 } as const;
/** Меньше — доли не считаем (null): по 3 ответам выводы не делают. */
export const SIGNAL_MIN = 20;
/** Вопрос попадает в «топ пропусков», если его задавали хотя бы столько раз. */
export const SIGNAL_TOP_MIN = 5;
const pct = (x: number) => `${Math.round(x * 100)} %`;

/** Сырьё сигналов прода (порт lib/db/langs.signalRows) → доли по языку. Только числа и id вопросов банка. */
export function signalsFrom(
  rows: {
    sessions: readonly { family: string; lang: string; skipped: readonly string[]; answered: readonly string[]; reasks: number }[];
    familyLang: ReadonlyMap<string, string>;
    events: readonly { family: string; outcome: string }[];
    spellings: readonly string[];
  },
  langs: readonly ReviewTaskLang[],
): LangSignals[] {
  const share = (n: number, d: number) => (d >= SIGNAL_MIN ? Number((n / d).toFixed(3)) : null);
  const langOf = (f: string) => rows.familyLang.get(f) ?? "ru";
  return langs.map((lang) => {
    const ss = rows.sessions.filter((s) => s.lang === lang);
    const skipped = ss.reduce((n, s) => n + s.skipped.length, 0);
    const answered = ss.reduce((n, s) => n + s.answered.length, 0);
    const reasks = ss.reduce((n, s) => n + s.reasks, 0);
    const per = new Map<string, { skip: number; all: number }>();
    for (const s of ss) {
      for (const q of s.skipped) {
        const x = per.get(q) ?? { skip: 0, all: 0 };
        x.skip++;
        x.all++;
        per.set(q, x);
      }
      for (const q of s.answered) {
        const x = per.get(q) ?? { skip: 0, all: 0 };
        x.all++;
        per.set(q, x);
      }
    }
    const top = [...per.entries()]
      .filter(([, x]) => x.all >= SIGNAL_TOP_MIN && x.skip > 0)
      .map(([ref, x]) => ({ ref, share: Number((x.skip / x.all).toFixed(2)) }))
      .sort((a, b) => b.share - a.share || a.ref.localeCompare(b.ref))
      .slice(0, 3);
    const ev = rows.events.filter((e) => langOf(e.family) === lang);
    const names = rows.spellings.filter((f) => langOf(f) === lang).length;
    return {
      lang,
      skipShare: share(skipped, skipped + answered),
      reaskShare: share(reasks, answered),
      browserShare: share(ev.filter((e) => e.outcome === "browser").length, ev.length),
      nameEdits: ss.length || names ? names : null,
      ...(top.length ? { top } : {}),
    };
  });
}

export function candidatesOf(s: LangSignals): Candidate[] {
  const out: Candidate[] = [];
  const top = s.top?.length ? ` (чаще всего: ${s.top.map((t) => `${t.ref} ${pct(t.share)}`).join(", ")})` : "";
  if (s.skipShare !== null && s.skipShare > SIGNAL_LIMITS.skip)
    out.push({ lang: s.lang, layer: "phrases", task: "dialog", why: `пропусков ${pct(s.skipShare)}${top} — вопросы непонятны или неуместны` });
  if (s.reaskShare !== null && s.reaskShare > SIGNAL_LIMITS.reask)
    out.push({ lang: s.lang, layer: "asr", task: "asr", why: `переспросов ${pct(s.reaskShare)} — распознавание не понимает` });
  if (s.browserShare !== null && s.browserShare > SIGNAL_LIMITS.browser)
    out.push({ lang: s.lang, layer: "voice", task: "phrases", why: `озвучка браузером ${pct(s.browserShare)} — нет студийного голоса` });
  if (s.nameEdits !== null && s.nameEdits >= SIGNAL_LIMITS.names)
    out.push({ lang: s.lang, layer: "book", task: "book", why: `семьи правили имена ${s.nameEdits} раз — глоссарий имён` });
  return out;
}

// ---------------- награда носителю ----------------

/** Сколько принятых сессий передать в rewardReviewer: с последней «полной» награды (3 сессии → 100 %). */
export function rewardSessions(sinceFull: number): number {
  return Math.max(1, sinceFull + 1);
}
export const isFullReward = (sessions: number) => sessions >= 3;
export const rewardLabel = (sessions: number) => (isFullReward(sessions) ? "100 % на цифровую «Стандарт»" : "−50 % (тарифы, язык, сказка; без печати)");
