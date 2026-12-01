// #465 (контур качества B, docs/v2/QUALITY_LOOP.md §4): отметки носителя на /review — без новой миграции.
// Хранятся в review_feedback.terms под ключом "$" (числовые ключи — по-прежнему оценки фокус-слов режима «слова»):
//   абзац (paragraph ≥ 0): { verdict: "ok" | "error", edits: [{ from, to, reason, at }], orig: true }
//     edited_text абзаца = перевод с применёнными правками слов — разбор (quality-digest) и золотой набор видят
//     «было → стало», как у прежней правки абзаца;
//   весь текст (paragraph = -1): { skip: "no_time" | "not_my_topic" | "orig_unclear", orig: true }.
// «Непонятен оригинал» — находка про БАНК (текст банка плохой), а не про перевод: в разбор перевода не идёт.
// Без server-only и node:* — модуль импортирует и экран проверяющего.

export const MARKS_KEY = "$";

/** Причина правки — одной кнопкой (смысл, неестественно, обращение, имя, реалия). */
export const EDIT_REASONS = ["meaning", "natural", "respect", "name", "realia"] as const;
export type EditReason = (typeof EDIT_REASONS)[number];
export const REASON_RU: Record<EditReason, string> = {
  meaning: "смысл",
  natural: "неестественно",
  respect: "обращение",
  name: "имя",
  realia: "реалия",
};
export const isEditReason = (v: unknown): v is EditReason => typeof v === "string" && (EDIT_REASONS as readonly string[]).includes(v);

/** Пропуск — с причиной. orig_unclear = «оригинал непонятен» (находка про банк). */
export const SKIP_REASONS = ["no_time", "not_my_topic", "orig_unclear"] as const;
export type SkipReason = (typeof SKIP_REASONS)[number];
export const SKIP_RU: Record<SkipReason, string> = { no_time: "нет времени", not_my_topic: "не моя тема", orig_unclear: "оригинал непонятен" };
export const isSkipReason = (v: unknown): v is SkipReason => typeof v === "string" && (SKIP_REASONS as readonly string[]).includes(v);

/** Обязательные оценки (вариант B): смысл, естественность, обращение. Имена и грамматика — по желанию. */
export const REQUIRED_CRITERIA = ["meaning", "natural", "respect"] as const;

export interface WordEdit {
  /** Как было в переводе (слово или фраза) */
  from: string;
  /** Как правильно */
  to: string;
  reason: EditReason;
  /** Позиция `from` в исходном абзаце перевода (символы) */
  at: number;
}

export type Verdict = "ok" | "error";

export interface Marks {
  verdict?: Verdict;
  edits?: WordEdit[];
  /** «Непонятен оригинал» (абзац или весь текст) */
  orig?: boolean;
  skip?: SkipReason;
  /** Данил решил по «непонятен оригинал»: текст оставить (с /review не принимается — только из админки) */
  kept?: boolean;
}

export const EDITS_MAX = 20;
export const EDIT_TEXT_MAX = 160;

export class MarksError extends Error {}

const clean = (s: unknown, max: number, field: string): string => {
  if (typeof s !== "string") throw new MarksError(field);
  const v = s.replace(/\s+/g, " ").trim();
  if (v.length > max) throw new MarksError(`${field}: длиннее ${max} символов`);
  return v;
};

/** Отметки из тела запроса / из базы. strict — для запроса (ошибка формата = 400), иначе мусор молча отбрасываем. */
export function parseMarks(raw: unknown, paragraph: number, strict = true): Marks {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) {
    if (strict) throw new MarksError("$");
    return {};
  }
  const r = raw as Record<string, unknown>;
  const out: Marks = {};
  try {
    if (r.orig === true) out.orig = true;
    if (!strict && r.kept === true) out.kept = true;
    if (paragraph >= 0) {
      if (r.verdict === "ok" || r.verdict === "error") out.verdict = r.verdict;
      else if (r.verdict !== undefined && r.verdict !== null) throw new MarksError("$.verdict");
      if (r.edits !== undefined && r.edits !== null) {
        if (!Array.isArray(r.edits)) throw new MarksError("$.edits");
        if (r.edits.length > EDITS_MAX) throw new MarksError(`$.edits: не больше ${EDITS_MAX}`);
        const edits: WordEdit[] = [];
        for (const [i, e] of r.edits.entries()) {
          if (!e || typeof e !== "object") throw new MarksError(`$.edits.${i}`);
          const x = e as Record<string, unknown>;
          const from = clean(x.from, EDIT_TEXT_MAX, `$.edits.${i}.from`);
          const to = clean(x.to, EDIT_TEXT_MAX, `$.edits.${i}.to`);
          if (!from) throw new MarksError(`$.edits.${i}.from`);
          if (!isEditReason(x.reason)) throw new MarksError(`$.edits.${i}.reason`);
          const at = typeof x.at === "number" && Number.isInteger(x.at) && x.at >= 0 && x.at < 20_000 ? x.at : -1;
          if (from === to) continue;
          edits.push({ from, to, reason: x.reason, at });
        }
        if (edits.length) out.edits = edits;
      }
    } else if (r.skip !== undefined && r.skip !== null) {
      if (!isSkipReason(r.skip)) throw new MarksError("$.skip");
      out.skip = r.skip;
    }
  } catch (e) {
    if (strict) throw e;
    return {};
  }
  return out;
}

/** Отметки из столбца terms (как в базе). */
export function readMarks(terms: unknown, paragraph: number): Marks {
  if (!terms || typeof terms !== "object") return {};
  return parseMarks((terms as Record<string, unknown>)[MARKS_KEY], paragraph, false);
}

export const hasMarks = (m: Marks) => Boolean(m.verdict || m.edits?.length || m.orig || m.skip);

/**
 * Перевод абзаца с применёнными правками слов. Правка ищется по `at` (точное место тапа), иначе — первое вхождение
 * `from`; правки, которых в тексте нет, и пересекающиеся — пропускаются.
 */
export function applyEdits(text: string, edits: readonly WordEdit[] = []): string {
  const spans: { a: number; b: number; to: string }[] = [];
  for (const e of edits) {
    let a = e.at >= 0 && text.slice(e.at, e.at + e.from.length) === e.from ? e.at : -1;
    if (a < 0) {
      for (let from = 0, i = text.indexOf(e.from); i >= 0; i = text.indexOf(e.from, from)) {
        if (spans.every((s) => i + e.from.length <= s.a || i >= s.b)) {
          a = i;
          break;
        }
        from = i + 1;
      }
    }
    if (a < 0) continue;
    const b = a + e.from.length;
    if (spans.some((s) => b > s.a && a < s.b)) continue;
    spans.push({ a, b, to: e.to });
  }
  spans.sort((x, y) => y.a - x.a);
  let out = text;
  for (const s of spans) out = out.slice(0, s.a) + s.to + out.slice(s.b);
  return out;
}

/** Слова абзаца для тапа: слово (буквы, цифры, дефис, апостроф) или «между» (пробелы, знаки). */
export function tapTokens(text: string): { text: string; at: number; word: boolean }[] {
  const out: { text: string; at: number; word: boolean }[] = [];
  const re = /[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu;
  let pos = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > pos) out.push({ text: text.slice(pos, at), at: pos, word: false });
    out.push({ text: m[0], at, word: true });
    pos = at + m[0].length;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), at: pos, word: false });
  return out;
}

/** Фраза из выделенных слов: от первого до последнего тапнутого (включительно). */
export function phraseOf(text: string, tokens: readonly { at: number; text: string }[], first: number, last: number): { from: string; at: number } {
  const a = tokens[Math.min(first, last)];
  const b = tokens[Math.max(first, last)];
  if (!a || !b) return { from: "", at: -1 };
  return { from: text.slice(a.at, b.at + b.text.length), at: a.at };
}

/** Строка для разбора: «совхоз → ауыл (реалия)». */
export const editLine = (e: Pick<WordEdit, "from" | "to" | "reason">) => `«${e.from}» → «${e.to || "—"}» (${REASON_RU[e.reason]})`;
