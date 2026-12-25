import "server-only";
// #1932: пары языков, которые были у книги до смены, — из согласий «Языки книги» (book_lang_consents.from_langs), последняя первой.
import { langsDbRepo } from "@/lib/db/api";
import type { BookLang, BookLangConsent } from "@/lib/types";

/** Сбой чтения не мешает книге: список просто без прежних пар. */
export async function earlierBookLangs(familyId: string): Promise<BookLang[][]> {
  try {
    const repo = langsDbRepo();
    if (repo) return await repo.earlierLangs(familyId);
    const mem = (globalThis as { __langConsents?: BookLangConsent[] }).__langConsents ?? [];
    return mem.filter((c) => c.family_id === familyId && c.reason === "change").map((c) => [...(c.from_langs ?? [])]).reverse();
  } catch (e) {
    console.warn("[langs] прежние языки книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return [];
  }
}
