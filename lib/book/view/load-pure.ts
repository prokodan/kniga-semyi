// Л2c (#1336, #1322; флаг book_any_lang): абзацы главы раздела для правки семьёй — чистая функция (тесты без сервера).
import { applyManual, chapterParas, mainRowOf, originWithManual, readManual } from "@/lib/book/assemble/manual";
import type { BookChapter, BookLang } from "@/lib/types";
import type { SectionEditLang } from "./types";

/** Л2c: абзацы главы раздела на языках показа — для правки семьёй и флажка. */
export function sectionEdit(manual: Partial<Record<string, unknown>>, rows: readonly BookChapter[], langs: readonly BookLang[]): SectionEditLang[] {
  const main = mainRowOf([...rows]);
  if (!main?.text?.trim()) return [];
  const originParas = originWithManual(main, readManual(manual[main.lang]));
  return langs.flatMap((lang) => {
    const row = rows.find((r) => r.lang === lang && r.status === "ready" && r.source_hash === main.source_hash);
    if (!row?.text?.trim()) return [];
    const origin = row === main ? chapterParas(main.text ?? "") : originParas;
    return [{ lang, paras: applyManual(chapterParas(row.text), readManual(manual[lang]), origin) }];
  });
}
