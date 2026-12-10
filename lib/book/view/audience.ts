import "server-only";
// U5: кабинет центра (/center, /center/families, /center/archive) и архив киоска (/kiosk/archive, «▶ Показ») на общем
// книжном модуле. Семья идёт через модуль, когда она из киоска (2C-4: сборщик книги — у всех; 2C-7: book_nav — у всех).
// Остальные семьи — прежние страницы.
// Модель каждой семьи — loadBookView с аудиторией центра или киоска (./capabilities.ts решает, что в неё попадёт).
// Сбой чтения одной семьи — её нет в ответе: страница показывает её как раньше и открывается.
import { bookRepoOrNull } from "@/lib/db/book";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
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
  return f.source === "kiosk";
}

/** id семей киоска на модуле. ids — только среди этих (null — все семьи киоска). */
export async function moduleFamilyIds(ids: readonly string[] | null = null): Promise<string[]> {
  if (ids && ids.length === 0) return [];
  const repo = bookRepoOrNull(); // А3-5: область book
  if (!repo) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    return [...(store.families?.values() ?? [])].filter((f) => (!ids || ids.includes(f.id)) && onBookModule(f)).map((f) => f.id);
  }
  return (await repo.kioskFamilies(ids)).filter(onBookModule).map((f) => f.id);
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
