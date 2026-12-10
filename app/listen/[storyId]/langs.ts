import "server-only";
// #374 (флаг lang_change): языки подписей страницы голоса. Базовая пара — как раньше (familyBookLangsById);
// докупленный третий язык — только с lang_change (флаг семьи — по families.labs). Книга из двух языков — лишнего
// запроса нет, результат тот же.
import { bookRepoOrNull } from "@/lib/db/book";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import { type FamilySource, type SourceCtx } from "@/lib/source-rules";
import { familyBookLangsById } from "@/lib/pipeline/book-langs";
import { shownBookLangs } from "@/lib/pipeline/langs";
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
