import "server-only";
// U5: кабинет центра (/center, /center/families, /center/archive) и архив киоска (/kiosk/archive, «▶ Показ») на общем
// книжном модуле. Семья идёт через модуль, когда она из киоска со сборщиком книги (book_assembler — «Киоск на v2», как
// раньше #587) И у неё включён book_nav. Остальные семьи — прежние страницы, байт в байт (v1).
// Модель каждой семьи — loadBookView с аудиторией центра или киоска (./capabilities.ts решает, что в неё попадёт).
// Сбой чтения одной семьи — её нет в ответе: страница показывает её как раньше и открывается.
import { getDbOrNull } from "@/lib/db";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { BookAudience } from "./capabilities";
import { loadBookView } from "./load";
import type { BookView } from "./types";

export interface ModuleFamilyPick {
  id: string;
  source?: string | null;
  labs?: string[] | null;
}

/** Семья киоска показывается на книжном модуле (центр, киоск). */
export function onBookModule(f: ModuleFamilyPick): boolean {
  if (f.source !== "kiosk") return false;
  const ctx = { familyId: f.id, labs: f.labs ?? null };
  return flag("book_assembler", ctx) && flag("book_nav", ctx);
}

/** id семей киоска на модуле. ids — только среди этих (null — все семьи киоска). */
export async function moduleFamilyIds(ids: readonly string[] | null = null): Promise<string[]> {
  if (ids && ids.length === 0) return [];
  const db = getDbOrNull();
  if (!db) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    return [...(store.families?.values() ?? [])].filter((f) => (!ids || ids.includes(f.id)) && onBookModule(f)).map((f) => f.id);
  }
  // "*": labs — колонка из миграции #223
  let q = db.from("families").select("*").eq("source", "kiosk");
  if (ids) q = q.in("id", [...ids]);
  const { data, error } = await q.limit(2000);
  if (error) throw new Error(`книжный модуль: семьи — ${error.message}`);
  return ((data ?? []) as ModuleFamilyPick[]).filter(onBookModule).map((f) => f.id);
}

/** Модели книг семей на модуле: id семьи → модель. Семьи не на модуле и не прочитанные в ответ не попадают. */
export async function loadModuleViews(
  ids: readonly string[] | null,
  opts: { audience: Exclude<BookAudience, "family">; recipes?: boolean },
): Promise<Map<string, BookView>> {
  return loadViews(await moduleFamilyIds(ids), opts);
}

/** Модели книг этих семей (модуль уже решён вызывающим — например, по labs из своего запроса). */
export async function loadViews(
  list: readonly string[],
  opts: { audience: Exclude<BookAudience, "family">; recipes?: boolean },
): Promise<Map<string, BookView>> {
  const out = new Map<string, BookView>();
  await Promise.all(
    list.map(async (id) => {
      try {
        const view = await loadBookView(id, {
          audience: opts.audience,
          recipes: opts.recipes,
        });
        if (view) out.set(id, view);
      } catch (e) {
        console.warn(`[book-view] ${opts.audience} ${id.slice(0, 8)}: ${e instanceof Error ? e.message : e}`);
      }
    }),
  );
  return out;
}
