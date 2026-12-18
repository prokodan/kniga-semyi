// #442 (флаг family_review): после правки имени в /draft глава показывает «В словаре имён тоже поправили: …».
// Текст приходит из ответа PATCH /api/stories/:id/edit через ?names= — берём только узнаваемую строку разумной длины.
// Л9c (#1177): строку ответа сервер пишет на языке интерфейса (ключ ch.namesFixed) — узнаём начало на любом из языков.
import { LOCALES } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const MARK = "\u0000";
const PREFIXES = LOCALES.map((l) => translate(l, "ch.namesFixed", { list: MARK }).split(MARK)[0]!);

export function namesNoteFromQuery(raw: string | string[] | undefined): string | null {
  const s = (Array.isArray(raw) ? raw[0] : raw)?.replace(/\s+/g, " ").trim();
  const prefix = s ? PREFIXES.find((p) => s.startsWith(p)) : undefined;
  if (!s || prefix === undefined || s.length > 400 || s.length <= prefix.length + 4) return null;
  return s;
}
