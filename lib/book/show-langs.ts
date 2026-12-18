import "server-only";
// [Л11a] #1466 (C-09 аудита Л10): показ книги не зависит от флага book_any_lang.
// Флаг управляет только созданием нового: выбором новых пар языков, «Добавить язык», правкой абзацев главы и конвейером
// (история на языке рассказа, сборка, переводы). То, что семья уже получила с флагом, — истории на языке рассказа
// (оригинал — строка story_texts с is_original, text_ru пуст), книга kk | en, en | ru, uk, докупленный третий язык, — видно и
// после отката флага: страница книги и раздела, PDF, /listen. Откат больше не прячет данные, а только останавливает новое.
//
// Старые семьи (ru; ru | ko; ru | kk без строк-оригиналов) — байт в байт как раньше: прежние пары идут прежним путём
// (legacyShape / anyView в lib/book/display.ts), а effectiveBookLangs с { any: true } у них даёт те же языки — докупить
// en / uk / ru третьим без флага было нельзя. Сторож — eval/parity/control.test.ts «откат book_any_lang».
import type { BookLangFlags } from "@/lib/pipeline/langs";
import type { SourceCtx } from "@/lib/source-rules";
import { flagFor } from "@/lib/source-flag";

/** Флаги языков книги для ПОКАЗА: lang_kk — как у семьи, «любой язык» — всегда (данные уже есть — показываем). */
export function showLangFlags(ctx: SourceCtx): Required<BookLangFlags> {
  return { kk: flagFor("lang_kk", ctx), any: true, tr: true };
}

/** Строки текстов историй: есть ли среди них оригинал на языке рассказа (Л4e) — его показ не зависит от флага. */
export function hasNativeRows(rows: readonly { is_original?: boolean | null }[] | null | undefined): boolean {
  return (rows ?? []).some((r) => Boolean(r.is_original));
}
