// #442 (флаг family_review): после правки имени в /draft глава показывает «В словаре имён тоже поправили: …».
// Текст приходит из ответа PATCH /api/stories/:id/edit через ?names= — берём только узнаваемую строку разумной длины.
const PREFIX = "В словаре имён тоже поправили: ";

export function namesNoteFromQuery(raw: string | string[] | undefined): string | null {
  const s = (Array.isArray(raw) ? raw[0] : raw)?.replace(/\s+/g, " ").trim();
  if (!s || !s.startsWith(PREFIX) || s.length > 400 || s.length <= PREFIX.length + 4) return null;
  return s;
}
