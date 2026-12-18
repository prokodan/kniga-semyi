import "server-only";
// #374 (флаг lang_change): языки подписей страницы голоса. Базовая пара — как раньше (familyBookLangsById);
// докупленный третий язык — только с lang_change (флаг семьи — по families.labs). Книга из двух языков — лишнего
// запроса нет, результат тот же.
import { bookRepoOrNull } from "@/lib/db/book";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { type FamilySource, type SourceCtx } from "@/lib/source-rules";
import { familyBookLangsById } from "@/lib/pipeline/book-langs";
import { effectiveBookLangs, shownBookLangs } from "@/lib/pipeline/langs";
import { anyView, bookDisplay } from "@/lib/book/display";
import { showLangFlags } from "@/lib/book/show-langs";
import type { BookLang } from "@/lib/types";

export async function listenLangs(familyId: string): Promise<BookLang[]> {
  const langs = await familyBookLangsById(familyId);
  if (langs.length < 3) return langs;
  return shownBookLangs(langs, flagFor("lang_change", await familyCtx(familyId)));
}

async function familyCtx(familyId: string): Promise<SourceCtx> {
  try {
    const repo = bookRepoOrNull(); // А3-5: область book
    if (!repo) {
      const store = getFamilyStore() as Partial<MemoryFamilyStore>;
      const f = store.families?.get(familyId) as { labs?: string[] | null; source?: FamilySource } | undefined;
      return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
    }
    const f = await repo.familyCtx(familyId);
    return { familyId, labs: f?.labs ?? null, source: f?.source ?? "family" };
  } catch {
    return { familyId, labs: null, source: "family" }; // без labs — только окружение
  }
}

/**
 * Л2c (#1336, флаг book_any_lang): языки книги на любом языке — от реестра, основной первым. null — флаг выключен или пара
 * прежняя (ru,ko / ru,kk / ru): страница голоса идёт прежним путём (listenLangs), байт в байт.
 */
export async function listenAnyLangs(familyId: string): Promise<BookLang[] | null> {
  try {
    const ctx = await familyCtx(familyId);
    // [Л11a] #1466: без проверки book_any_lang — книга на любом языке слышна и после отката; прежние пары — null (anyView)
    const repo = bookRepoOrNull();
    const f = repo ? await repo.bookFamily(familyId) : ((getFamilyStore() as Partial<MemoryFamilyStore>).families?.get(familyId) ?? null);
    if (!f) return null;
    const langs = effectiveBookLangs(f, showLangFlags(ctx));
    return anyView(bookDisplay(langs, true)) ? langs : null;
  } catch {
    return null;
  }
}
