// #353: проверка тела запроса страницы проверяющего 2.0 — как #232 (parseFeedback) + оценки фокус-слов.
import { FeedbackError, LIMITS, parseFeedback } from "@/app/admin/reviews/_lib/core";
import { MARKS_KEY, MarksError, hasMarks, parseMarks } from "@/lib/quality/marks";
import { TERMS_MAX, type TermVerdicts } from "./core";
import type { CheckFeedbackInput } from "./repo";

export { FeedbackError };

export const FIX_MAX = 200;

export function parseCheckFeedback(body: unknown): CheckFeedbackInput {
  const base = parseFeedback(body);
  const raw = (body as Record<string, unknown>).terms;
  if (raw === undefined || raw === null) return { ...base, terms: null };
  if (typeof raw !== "object" || Array.isArray(raw)) throw new FeedbackError("terms");
  const terms: TermVerdicts = {};
  // #465: отметки носителя (верно / есть ошибка, правки слов с причиной, «непонятен оригинал», причина пропуска)
  const rawMarks = (raw as Record<string, unknown>)[MARKS_KEY];
  if (rawMarks !== undefined) {
    try {
      const marks = parseMarks(rawMarks, base.paragraph);
      if (hasMarks(marks)) (terms as Record<string, unknown>)[MARKS_KEY] = marks;
    } catch (e) {
      throw new FeedbackError(e instanceof MarksError ? `terms.${e.message}` : "terms.$");
    }
  }
  const verdictKeys = Object.keys(raw as Record<string, unknown>).filter((k) => k !== MARKS_KEY);
  if (base.paragraph !== -1 && verdictKeys.length) throw new FeedbackError("слова — только на весь текст (paragraph = -1)");
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (k === MARKS_KEY) continue;
    const n = Number(k);
    if (!/^\d+$/.test(k) || n >= TERMS_MAX) throw new FeedbackError(`terms.${k}`);
    if (!v || typeof v !== "object") throw new FeedbackError(`terms.${k}`);
    const { ok, fix } = v as { ok?: unknown; fix?: unknown };
    if (ok !== true && ok !== false && ok !== null && ok !== undefined) throw new FeedbackError(`terms.${k}.ok`);
    const verdict: boolean | null = ok === true ? true : ok === false ? false : null;
    if (fix !== undefined && fix !== null && typeof fix !== "string") throw new FeedbackError(`terms.${k}.fix`);
    const f = typeof fix === "string" ? fix.replace(/\s+/g, " ").trim() : "";
    if (f.length > FIX_MAX) throw new FeedbackError(`terms.${k}.fix: длиннее ${FIX_MAX} символов`);
    terms[k] = { ok: verdict, fix: verdict === false && f ? f : null };
  }
  return { ...base, terms };
}

export { LIMITS };
