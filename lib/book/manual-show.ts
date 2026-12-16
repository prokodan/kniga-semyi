// Л2c (#1336, #1322; флаг book_any_lang): показ главы с ручными правками семьи — страница раздела и PDF. Правки хранятся
// отдельно от текста сборщика (book_chapters.manual, Л2b-1); здесь их накладываем на строку перед разбором на куски.
// Чистая функция без server-only.
import { applyManual, chapterParas, originWithManual, readManual } from "@/lib/book/assemble/manual";
import type { BookChapter } from "@/lib/types";

/** Л2c: строка главы с ручными правками семьи (абзацы целиком); главная строка — оригинал для флажка. */
export function withManual(manual: Partial<Record<string, unknown>>, row: BookChapter, mains: readonly BookChapter[]): BookChapter {
  const edits = readManual(manual[row.lang]);
  if (!edits.length || !row.text?.trim()) return row;
  const main = mains.find((m) => m.block === row.block && m.storyteller_id === row.storyteller_id && m.source_hash === row.source_hash) ?? row;
  const origin = main === row ? chapterParas(main.text ?? "") : originWithManual(main, readManual(manual[main.lang]));
  return { ...row, text: applyManual(chapterParas(row.text), edits, origin).map((p) => p.text).join("\n\n") };
}

