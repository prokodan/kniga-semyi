import "server-only";
// #299: языки книги семьи для подписей интерфейса (сервер). Тот же расчёт, что в конвейере и PDF:
// families.book_langs с учётом флагов (effectiveBookLangs). Сбой / нет колонки — как до v2 (ru, ko):
// подписи остаются прежними, страница не падает.
// Л8a (#1415, A-01 / A-02): одно место для флагов языков книги — lang_kk и book_any_lang по правилу источника (bookLangFlags).
// Экраны, конвейер и сборка берут языки книги через familyBookLangs или effectiveBookLangs(…, bookLangFlags(…)); вызов
// без book_any_lang видел книгу с en / uk как «ru + ko». Сторож — eval/parity/book-langs.test.ts.
import { pipelineOpsOrNull } from "@/lib/db/pipeline";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flagFor } from "@/lib/source-flag";
import type { SourceCtx } from "@/lib/source-rules";
import { DEFAULT_BOOK_LANGS, type BookLang, type Family } from "@/lib/types";
import { effectiveBookLangs, type BookLangFlags } from "./langs";
import { showLangFlags } from "@/lib/book/show-langs";

type FamilyLangs = Pick<Family, "id" | "source"> & { book_langs?: readonly string[] | null; labs?: string[] | null };

/** Л8a: флаги языков книги семьи — lang_kk и book_any_lang (правило источника: киоск и центр закрыты, как у flagFor). */
export function bookLangFlags(ctx: SourceCtx): Required<BookLangFlags> {
  return { kk: flagFor("lang_kk", ctx), any: flagFor("book_any_lang", ctx), tr: flagFor("lang_tr", ctx) };
}

/** Флаги языков книги уже загруженной семьи — для addLangOffers и других правил «что можно добавить» (Л9a, #1416). */
export function familyLangFlags(family: FamilyLangs): Required<BookLangFlags> {
  return bookLangFlags({ familyId: family.id, labs: family.labs ?? null, source: family.source });
}

/** Языки книги уже загруженной семьи (страницы по токену). Л8a: с book_any_lang — языки семьи (en / uk тоже). */
export function familyBookLangs(family: FamilyLangs): BookLang[] {
  const flags = familyLangFlags(family);
  return effectiveBookLangs(family, flags);
}

/**
 * П3 (#1475): языки книги для ПОКАЗА (хаб — чипы языков, древо, словарь имён, черновик, рецепты, глава, онлайн-книга):
 * как у страницы книги и PDF (showLangFlags, Л11a) — докупленный при book_any_lang третий язык (en / uk, ru третьим у
 * kk | en) виден и после отката флага. Для нового (перевод рецептов и имён, «что можно добавить», конвейер) —
 * familyBookLangs: флаг решает только создание. У прежних семей (ru; ru | ko; ru | kk) — те же языки, что familyBookLangs.
 */
export function familyShowLangs(family: FamilyLangs): BookLang[] {
  return effectiveBookLangs(family, showLangFlags({ familyId: family.id, labs: family.labs ?? null, source: family.source }));
}

/** Языки книги по id семьи (страница голоса /listen — без токена). */
export async function familyBookLangsById(familyId: string): Promise<BookLang[]> {
  try {
    const ops = pipelineOpsOrNull(); // А3-3: Kysely или прежний supabase-js; без базы — память
    if (!ops) {
      const store = getFamilyStore() as Partial<MemoryFamilyStore>;
      const family = store.families?.get(familyId);
      return family ? familyBookLangs(family) : [...DEFAULT_BOOK_LANGS];
    }
    const data = await ops.familyLangs(familyId);
    if (!data) return [...DEFAULT_BOOK_LANGS];
    return familyBookLangs(data as FamilyLangs);
  } catch (e) {
    console.warn("[book-langs]", e instanceof Error ? e.message : e);
    return [...DEFAULT_BOOK_LANGS];
  }
}
