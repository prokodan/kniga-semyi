import "server-only";
// #374 (флаг lang_change): языки подписей страницы голоса. Базовая пара — как раньше (familyBookLangsById);
// докупленный третий язык — только с lang_change (флаг семьи — по families.labs). Книга из двух языков — лишнего
// запроса нет, результат тот же.
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import { familyBookLangsById } from "@/lib/pipeline/book-langs";
import { shownBookLangs } from "@/lib/pipeline/langs";
import type { BookLang } from "@/lib/types";

export async function listenLangs(familyId: string): Promise<BookLang[]> {
  const langs = await familyBookLangsById(familyId);
  if (langs.length < 3) return langs;
  return shownBookLangs(langs, flag("lang_change", { familyId, labs: await familyLabs(familyId) }));
}

async function familyLabs(familyId: string): Promise<string[] | null> {
  try {
    const db = getDbOrNull();
    if (!db) {
      const store = getFamilyStore() as Partial<MemoryFamilyStore>;
      return (store.families?.get(familyId) as { labs?: string[] | null } | undefined)?.labs ?? null;
    }
    const { data } = await db.from("families").select("labs").eq("id", familyId).maybeSingle();
    return (data as { labs?: string[] | null } | null)?.labs ?? null;
  } catch {
    return null; // без labs — только окружение
  }
}
