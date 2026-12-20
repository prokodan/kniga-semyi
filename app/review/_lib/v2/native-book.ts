// Х-финал (дополнение Данила): тип «Книга» для языков без русского оригинала (en, uk, tr) — главы на языке рассказа из
// вымышленных eval-персонажей (eval/personas/langs, lib/review/n2/personas.ts): родной текст рассказчика, без перевода.
// Живых семей здесь нет и не будет; демо-семьи — только ru → ko, поэтому их главы остаются у пары ru-ko (bookCards).
// Чистый модуль: без окружения и server-only (тесты).
import { personasOf } from "@/lib/review/n2/personas";
import type { ReviewTaskLang } from "@/lib/types";
import type { CatalogCard } from "./core";

/** Языки, у которых «Книга» — родные главы персонажей; kk и ko — пара с русским оригиналом (как раньше). */
export const NATIVE_BOOK_LANGS: readonly ReviewTaskLang[] = ["en", "uk", "tr"];

/** Одна глава персонажа = одна карточка: истории раздела (заголовок и слова рассказчика) на его языке. */
export function nativeBookCards(lang: ReviewTaskLang): CatalogCard[] {
  if (!NATIVE_BOOK_LANGS.includes(lang)) return [];
  return personasOf(lang).flatMap((p) =>
    p.chapters
      .map((ch): CatalogCard | null => {
        const text = ch.stories
          .map((s) => [s.title, [s.answer, ...s.followups.map((f) => f.answer)].filter(Boolean).join("\n\n")].filter(Boolean).join("\n\n"))
          .filter(Boolean)
          .join("\n\n")
          .trim();
        // source пуст: оригинала нет, карточка показывает один родной текст (V2Page прячет «По-русски», когда source = text)
        return text ? { ref: `book:p:${p.key}:${ch.block}`, kind: "chapter", group: `${p.name} · ${ch.block}`, source: "", text } : null;
      })
      .filter((c): c is CatalogCard => c !== null),
  );
}
