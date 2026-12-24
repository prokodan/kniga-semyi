import "server-only";
// U5: кабинет центра (/center, /center/families, /center/archive) и архив киоска (/kiosk/archive, «▶ Показ») на общем
// книжном модуле. Семья идёт через модуль, когда это книга центра (Ц1: centerOf; 2C-4: сборщик книги — у всех; 2C-7: book_nav — у всех).
// Остальные семьи — прежние страницы.
// Модель каждой семьи — loadBookView с аудиторией центра или киоска (./capabilities.ts решает, что в неё попадёт).
// Сбой чтения одной семьи — её нет в ответе: страница показывает её как раньше и открывается.
import { bookRepoOrNull } from "@/lib/db/book";
import { getFamilyStore, type MemoryFamilyStore } from "@/lib/db/access";
import { centerOf, inCenter, type CenterRow } from "@/lib/centers/books";
import { memoryRowsOf } from "@/lib/centers/memory-rows";
import type { BookAudience } from "./capabilities";
import { loadBookView } from "./load";
import type { BookView } from "./types";

export interface ModuleFamilyPick {
  id: string;
  source?: string | null;
  labs?: string[] | null;
  /** Ц1 (centers_v1): строка org_books книги; поля нет — флаг выключен */
  row?: CenterRow | null;
}

/** Книга центра показывается на книжном модуле (кабинет, киоск). */
export function onBookModule(f: ModuleFamilyPick): boolean {
  return centerOf(f, f.row) !== null;
}

/** Какие из этих семей — книги центра orgId (они и на модуле). Чужие и неизвестный центр — мимо. */
export async function moduleFamilyIds(orgId: string, ids: readonly string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  const repo = bookRepoOrNull(); // А3-5: область book
  if (!repo) {
    const store = getFamilyStore() as Partial<MemoryFamilyStore>;
    const marks = await memoryRowsOf(ids);
    return [...(store.families?.values() ?? [])].filter((f) => ids.includes(f.id) && inCenter(orgId, centerOf(f, marks?.get(f.id)))).map((f) => f.id);
  }
  return (await repo.centerFamilies(orgId, ids)).filter((f) => inCenter(orgId, centerOf(f, f.row))).map((f) => f.id);
}

/** Модели книг центра orgId: id семьи → модель. Чужие книги и не прочитанные в ответ не попадают. */
export async function loadModuleViews(
  orgId: string,
  ids: readonly string[],
  opts: { audience: Exclude<BookAudience, "family">; recipes?: boolean },
): Promise<Map<string, BookView>> {
  return loadViews(await moduleFamilyIds(orgId, ids), opts);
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
