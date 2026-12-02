// #494 (docs/v2/BOOK_ASSEMBLER.md §3.6, флаг book_assembler): обратный перевод главы ЦЕЛИКОМ другой моделью.
// Перевод главы проверяют правила без ИИ (lib/book/assemble/translate.ts); здесь — проверка смысла: другая модель
// (шаг back_translate; модель, которая переводила, исключается — RunOptions.avoidModels) переводит корейскую или
// казахскую главу обратно на русский, ставит «смысл 1–5» и флажки сомнительных мест. Те же функции, что у историй в
// eval: backTranslate (eval/kr-check.ts) и backTranslateKkJudged (eval/kk-check.ts).
//
// Флажок major (или смысл ≤ 3), оставшийся после одного повтора перевода, — пометка «проверить перевод»
// (scores.back.review у строки перевода) в /admin/chapters, и (решение 02.12, вариант «г») перевод главы на этом языке
// НЕ показывается: семья видит переводы историй этой главы (translationHeld, lib/book/level/review.ts); русская глава
// и другие языки — как были. Проверка не ответила (ИИ недоступен) — перевод показывается без пометки, причина — в
// scores.back.error. Без базы: вызывают сервер (job.ts) и eval (eval/assembler-translate.ts).
// #567 «б» (решение Данила 02.12): major засчитывается, только если второй взгляд оценщика согласен (confirm), иначе —
// «спорно»; у каждого флажка — номер абзаца, повтор переводит только абзацы с замечаниями (backNote «Абзац N: …»);
// обратный перевод на русский хранится (backRu) — человеку в /admin/chapters. Пороги — translate-policy.ts.
import { backTranslateKkJudged } from "@/eval/kk-check";
import { backTranslate, koryoGlossary } from "@/eval/kr-check";
import type { AiRouter } from "@/lib/ai/router";
import type { BookLang } from "@/lib/types";
import { TRANSLATION_POLICY } from "./translate-policy";

type Ai = Pick<AiRouter, "runWithMeta">;
type RunOpts = Parameters<AiRouter["runWithMeta"]>[2];

/** Смысл по обратному переводу ниже или равен этому — «проверить перевод» и перевод главой не показываем. */
export const BACK_MEANING_REVIEW = TRANSLATION_POLICY.meaningHide;

export interface BackFlag {
  /** Фрагмент перевода */
  fragment: string;
  /** Как он читается обратно */
  back: string;
  /** Что было в оригинале */
  ru: string;
  issue: string;
  /** Номер абзаца перевода (с 0), где фрагмент; нет — место не нашли */
  para?: number;
}

export interface ChapterBack {
  lang: Exclude<BookLang, "ru">;
  /** Смысл 1–5 (5 — совпадает полностью); null — проверка не вернула оценку */
  meaning: number | null;
  /**
   * Флажки major, которые засчитываются: подтверждённые вторым взглядом оценщика (#567 «б» п. 5) и найденные кодом
   * (год пропал после обратного перевода). Неверные имена, годы, родство, пропущенное или добавленное событие.
   */
  major: BackFlag[];
  /** major, с которым второй взгляд не согласился, — «спорно», не major */
  disputed: BackFlag[];
  /** Сколько флажков minor (тон, оттенки) */
  minor: number;
  /** minor с местом — по ним ищем абзацы для повтора, когда смысл ≤ порога */
  minorFlags: BackFlag[];
  /** Глава помечается «проверить перевод» в /admin/chapters, перевод главой не показывается */
  review: boolean;
  /** Обратный перевод на русский — человеку в /admin/chapters (Данил корейский не читает) */
  backRu: string;
  provider: string;
  model: string;
}

export interface BackInput {
  id: string;
  lang: Exclude<BookLang, "ru">;
  /** Русская глава так, как её читает читатель (без строк подзаголовков) */
  textRu: string;
  /** Перевод главы (без строк подзаголовков) */
  text: string;
  /** Эпиграф перевода */
  quote?: string;
  /**
   * #567 «б» п. 5: подтверждать major вторым взглядом оценщика (TRANSLATION_POLICY.confirmMajor). Сервер (job.ts) — да;
   * не задано — каждый major засчитывается, как раньше (eval/assembler-translate.ts пока зовёт без него).
   */
  confirm?: boolean;
}

const clip = (s: string | undefined, n: number) => (s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

/** Абзацы текста главы (через пустую строку). */
export const chapterParas = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

const squash = (s: string) => s.replace(/[\s«»"“”„.,!?;:—–-]+/g, "");

/** В каком абзаце перевода фрагмент: по началу фрагмента, потом по концу. Не нашли — undefined. */
export function locateFragment(fragment: string, paras: readonly string[]): number | undefined {
  const f = squash(fragment);
  if (f.length < 2) return undefined;
  const keys = [f.slice(0, 12), f.slice(-12), f.slice(0, 6)].filter((k) => k.length >= 2);
  for (const k of keys) {
    const i = paras.findIndex((p) => squash(p).includes(k));
    if (i >= 0) return i;
  }
  return undefined;
}

/** Флажок обратного перевода до подтверждения: откуда он (модель / код / оценка смысла). */
interface RawFlag extends BackFlag {
  severity: "major" | "minor";
  rule: "back_translate" | "back:years" | "meaning";
}

/**
 * #567 «б» п. 5: второй взгляд на major. Оценщик (модель ≠ переводчика: те же opts с avoidModels) отдельным вызовом
 * получает абзац оригинала, абзац перевода и утверждение первого проверяющего; согласен — major, нет — «спорно».
 * Не ответил по этому абзацу — major остаётся (осторожно). ИИ недоступен — ошибка уходит вызывающему (повторит таймер).
 */
async function confirmMajors(ai: Ai, c: BackInput, flags: RawFlag[], ruParas: string[] | null, paras: string[], textRu: string, opts?: RunOpts): Promise<{ agree: RawFlag[]; disputed: RawFlag[] }> {
  if (!c.confirm || !TRANSLATION_POLICY.confirmMajor || !flags.length) return { agree: flags, disputed: [] };
  const asked = flags.slice(0, TRANSLATION_POLICY.confirmMax);
  const items = asked.map((f, k) => ({
    id: `${c.id}#${k + 1}`,
    text_ru: (f.para !== undefined && ruParas ? ruParas[f.para] : textRu)!.slice(0, 6000) || textRu.slice(0, 6000),
    text_ko: (f.para !== undefined ? paras[f.para]! : f.fragment).slice(0, 6000),
    quote_ko: "",
    claim: `«${f.fragment}» — ${f.issue}${f.ru ? ` (в оригинале: «${f.ru}»)` : ""}`.slice(0, 600),
  }));
  const res = await ai.runWithMeta("back_translate", { ...(c.lang === "kk" ? { lang: "kk" as const } : {}), confirm: true, chapters: items }, opts);
  const byId = new Map(res.output.chapters.map((x) => [x.id, x]));
  const agree: RawFlag[] = [...flags.slice(asked.length)];
  const disputed: RawFlag[] = [];
  asked.forEach((f, k) => {
    const r = byId.get(`${c.id}#${k + 1}`);
    if (!r || r.flags.some((x) => x.severity === "major")) agree.push(f);
    else disputed.push(f);
  });
  return { agree, disputed };
}

const plainFlag = ({ fragment, back, ru, issue, para }: RawFlag): BackFlag => ({ fragment, back, ru, issue, ...(para !== undefined ? { para } : {}) });

/** Обратный перевод одной главы другой моделью. Ошибки ИИ (AiUnavailableError) не глотает — решает вызывающий. */
export async function backTranslateChapter(ai: Ai, c: BackInput, opts?: RunOpts): Promise<ChapterBack> {
  const textRu = c.textRu.replace(/^## .*$/gm, "").trim();
  const paras = chapterParas(c.text);
  const ruAll = chapterParas(textRu);
  const ruParas = ruAll.length === paras.length ? ruAll : null;
  let raw: RawFlag[];
  let meaning: number | null;
  let backRu: string;
  let provider: string;
  let model: string;
  if (c.lang === "ko") {
    const r = await backTranslate(ai, [{ id: c.id, kind: "chapter", label: c.id, block: c.id, text_ru: textRu, text_ko: c.text, quote_ko: c.quote ?? "" }], koryoGlossary(), opts);
    raw = r.flags
      .filter((f) => f.id === c.id)
      .map((f) => ({ fragment: clip(f.ko, 80), back: clip(f.back_ru, 120), ru: clip(f.ru, 120), issue: clip(f.issue, 200), severity: f.severity, rule: f.rule === "meaning" ? ("meaning" as const) : ("back_translate" as const) }));
    ({ provider, model } = r);
    meaning = r.meaning[c.id] ?? null;
    backRu = r.back[c.id] ?? "";
  } else {
    const r = await backTranslateKkJudged(ai, [{ id: c.id, label: c.id, text_ru: textRu, text_kk: c.text, quote_kk: c.quote ?? "" }], opts, { yearsAsSaid: true });
    raw = r.flags
      .filter((f) => f.id === c.id)
      .map((f) => ({ fragment: clip(f.kk, 80), back: "", ru: "", issue: clip(f.issue, 200), severity: f.severity, rule: f.rule === "meaning" ? ("meaning" as const) : f.rule === "back:years" ? ("back:years" as const) : ("back_translate" as const) }));
    ({ provider, model } = r);
    meaning = r.meaning[c.id] ?? null;
    backRu = r.back[c.id] ?? "";
  }
  // место каждого флажка — абзац перевода; «смысл ≤ 3» без места — не флажок, а оценка (решает meaning)
  for (const f of raw) {
    const p = f.rule === "back:years" ? undefined : locateFragment(f.fragment, paras);
    if (p !== undefined) f.para = p;
  }
  const flagged = raw.filter((f) => f.rule !== "meaning");
  const toConfirm = flagged.filter((f) => f.severity === "major" && f.rule === "back_translate" && f.fragment);
  const sure = flagged.filter((f) => f.severity === "major" && !toConfirm.includes(f));
  const { agree, disputed } = await confirmMajors(ai, c, toConfirm, ruParas, paras, textRu, opts);
  const major = [...sure, ...agree].map(plainFlag);
  const minors = flagged.filter((f) => f.severity === "minor");
  return {
    lang: c.lang,
    meaning,
    major,
    disputed: disputed.map(plainFlag),
    minor: minors.length,
    minorFlags: minors.filter((f) => f.para !== undefined).slice(0, 8).map(plainFlag),
    review: backReview({ major, meaning }),
    backRu: backRu.slice(0, 8000),
    provider,
    model,
  };
}

/** Перевод главой не показываем: major (подтверждённых) больше порога или смысл ≤ порога (TRANSLATION_POLICY). */
export function backReview(b: { major: readonly unknown[]; meaning: number | null }): boolean {
  return b.major.length > TRANSLATION_POLICY.majorMax || (b.meaning !== null && b.meaning <= TRANSLATION_POLICY.meaningHide);
}

/** Что хранится в book_chapters.scores.back строки перевода. */
export interface StoredBack {
  meaning: number | null;
  major: BackFlag[];
  /** #567: major, с которым второй взгляд не согласился, — «спорно» */
  disputed?: BackFlag[];
  minor: number;
  minorFlags?: BackFlag[];
  review: boolean;
  model: string;
  /** Обратный перевод на русский — для человека в /admin/chapters */
  backRu?: string;
  /** Проверка не состоялась (ИИ недоступен) — глава показана без неё */
  error?: string;
}

export function storedBack(b: ChapterBack): StoredBack {
  return {
    meaning: b.meaning,
    major: b.major.slice(0, 12),
    disputed: b.disputed.slice(0, 12),
    minor: b.minor,
    minorFlags: b.minorFlags.slice(0, 8),
    review: b.review,
    model: b.model,
    backRu: b.backRu,
  };
}

const flagsOf = (x: unknown): BackFlag[] =>
  Array.isArray(x) ? x.filter((f): f is BackFlag => Boolean(f && typeof f === "object" && typeof (f as BackFlag).issue === "string")) : [];

/** Прочитать scores.back строки перевода (форма могла быть записана старым кодом — читаем осторожно). */
export function readBack(scores: Record<string, unknown> | null | undefined): StoredBack | null {
  const b = (scores ?? {})["back"];
  if (!b || typeof b !== "object") return null;
  const o = b as Partial<StoredBack>;
  return {
    meaning: typeof o.meaning === "number" ? o.meaning : null,
    major: flagsOf(o.major),
    disputed: flagsOf(o.disputed),
    minor: typeof o.minor === "number" ? o.minor : 0,
    minorFlags: flagsOf(o.minorFlags),
    review: o.review === true,
    model: typeof o.model === "string" ? o.model : "",
    ...(typeof o.backRu === "string" ? { backRu: o.backRu } : {}),
    ...(typeof o.error === "string" ? { error: o.error } : {}),
  };
}

/** Строка перевода помечена «проверить перевод»: обратный перевод нашёл major / смысл ≤ 3, или имя не по словарю (#529). */
export function needsTranslationReview(row: { lang: BookLang; scores?: Record<string, unknown> | null; checks?: { check: string; severity: string }[] | null }): boolean {
  if (row.lang === "ru") return false;
  if (readBack(row.scores)?.review) return true;
  return (row.checks ?? []).some((c) => c.check === "name:dict");
}

// ---------------- повтор перевода по обратному переводу ----------------

const NOTE_HEAD = "Проверка обратным переводом нашла расхождения с оригиналом.";
const NOTE_TAIL = "Передай ровно смысл оригинала, ничего не добавляй и не поясняй, имена — ровно как в names, родство, числа и годы — как в оригинале.";
const flagLine = (f: BackFlag) => `${f.fragment ? `«${f.fragment}» — ` : ""}${f.issue}${f.ru ? ` (в оригинале: «${f.ru}»)` : ""}`;

/**
 * Замечание к повтору перевода главы по обратному переводу (#494; #567 «б» п. 3): засчитанные major, а если смысл ≤
 * порога — и minor с местом. Строка «Абзац N: …» — место нашли: повторим только этот абзац; «Вся глава: …» или
 * смысл ≤ порога без мест — повтор главы целиком. Детерминировано (те же флажки → тот же вход → тот же ключ ai_cache).
 * Повторять нечего — null.
 */
export function backNote(b: Pick<StoredBack, "major" | "meaning"> & { minorFlags?: readonly BackFlag[] }): string | null {
  const low = b.meaning !== null && b.meaning <= TRANSLATION_POLICY.meaningHide;
  const items = [...b.major, ...(low ? (b.minorFlags ?? []) : [])].slice(0, 8);
  if (!items.length) {
    if (!low) return null;
    return `${NOTE_HEAD}\nВся глава: смысл расходится с оригиналом (${b.meaning} из 5). Переведи главу заново целиком. ${NOTE_TAIL}`.slice(0, 600);
  }
  const lines = items.map((f) => (f.para !== undefined ? `Абзац ${f.para + 1}: ${flagLine(f)}` : `Вся глава: ${flagLine(f)}`));
  return `${NOTE_HEAD}\n${lines.join("\n")}\n${NOTE_TAIL}`;
}

/** Разбор backNote: замечания по абзацам (номер с 0) или «вся глава» (повтор целиком). Не замечание обратного перевода — null. */
export function parseBackNote(note: string | null | undefined): { paras: Map<number, string[]>; whole: boolean } | null {
  if (!note?.startsWith(NOTE_HEAD)) return null;
  const paras = new Map<number, string[]>();
  let whole = false;
  for (const line of note.split("\n")) {
    const m = /^Абзац (\d+): (.+)$/.exec(line);
    if (m) paras.set(Number(m[1]) - 1, [...(paras.get(Number(m[1]) - 1) ?? []), m[2]!]);
    else if (line.startsWith("Вся глава:")) whole = true;
  }
  return { paras, whole: whole || !paras.size };
}

/** Замечание к повтору абзацев (вход retry_note, ≤ 600): один абзац — «В этом абзаце», несколько — по номерам присланных. */
export function paragraphNote(items: readonly string[], paragraphs = 1): string {
  const where = paragraphs > 1 ? `Присланы ${paragraphs} абзаца(ев) главы, переводи каждый отдельно, абзацы через пустую строку. Замечания: ` : "В этом абзаце: ";
  return `${NOTE_HEAD} ${where}${items.join("; ")}. Переведи заново. ${NOTE_TAIL}`.slice(0, 600);
}

/** Чем меньше, тем лучше результат обратного перевода: сначала засчитанные major, потом смысл. */
export function backWeight(b: Pick<StoredBack, "major" | "meaning">): number {
  return b.major.length * 10 + (5 - (b.meaning ?? 3));
}
