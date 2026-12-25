import "server-only";
// #1959: ручные правки семьи (book_chapters.manual) — на строки глав книги одним чтением. Экран накладывает их у раздела
// (lib/book/view/load.ts), книга на любом языке — у себя (build.ts → anyBookInput); здесь — PDF обычных пар языков (ru,
// ru + ko, ru + kk) и пометка «главы обновились». Правило одно — withManual (./manual-show.ts), порядок тот же, что на экране:
// сначала имена семьи (spellChapterRow), потом правка. Текст сборщика в базе не меняется.
import { bookRepoOrNull } from "@/lib/db/book";
import type { BookChapter } from "@/lib/types";
import { readManual } from "./assemble/manual";
import { isMainRow } from "./level/review";
import { withManual } from "./manual-show";

/** Правки семьи по главам: ключ «рассказчик|раздел» → язык → сырые правки. Пусто — правок нет (или сбой чтения). */
export type FamilyEdits = ReadonlyMap<string, Partial<Record<string, unknown>>>;

export async function loadFamilyEdits(familyId: string): Promise<FamilyEdits> {
  const out = new Map<string, Partial<Record<string, unknown>>>();
  const repo = bookRepoOrNull();
  if (!repo) return out;
  try {
    for (const r of await repo.familyManual(familyId)) {
      if (!readManual(r.manual).length) continue;
      const key = `${r.storyteller_id}|${r.block}`;
      out.set(key, { ...out.get(key), [r.lang]: r.manual });
    }
  } catch (e) {
    console.warn(`[book] ${familyId.slice(0, 8)}: правки глав — ${e instanceof Error ? e.message : e}`);
  }
  return out;
}

/** Строки глав с правками семьи; правок нет — те же строки. */
export function applyFamilyEdits(rows: BookChapter[], edits: FamilyEdits): BookChapter[] {
  if (!edits.size) return rows;
  const mains = rows.filter((r) => isMainRow(r));
  return rows.map((r) => {
    const manual = edits.get(`${r.storyteller_id}|${r.block}`);
    return manual ? withManual(manual, r, mains) : r;
  });
}
