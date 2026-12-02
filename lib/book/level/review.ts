// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.5, флаг book_assembler): проверка главы человеком — /admin/chapters.
// По умолчанию ничего не меняется: показ главы решают проверки кодом и оценщик (status = ready). Человек может:
//   • готовую главу показывать рассказами («Показывать рассказами»);
//   • отклонённую — всё равно показать главой, но ТОЛЬКО если она отклонена по связности или по голосу. Отказ по фактам,
//     годам, «потеряно при сборке», словам семьи, перечню имён, длине, структуре — кнопки нет: такую главу человек не
//     выпускает, её чинят истории или сборщик.
// Решение хранится в book_chapters.review (кто / когда / что) и относится к одной сборке: глава пересобрана — решение
// больше не действует. Чистые функции: их читают показ (lib/book/chapters.ts), сборка (job.ts) и админка.
import type { BookChapter, ChapterReview } from "@/lib/types";

/** Проверки, отказ по которым человек может снять: оценщик «Связности» и доля «Голоса». */
export const OVERRIDABLE_CHECKS: readonly string[] = ["coherence", "voice"];

type Row = Pick<BookChapter, "status" | "lang" | "text" | "checks" | "source_hash"> & { review?: ChapterReview | null; scores?: Record<string, unknown> | null };

/**
 * #495: главная строка главы — сама сборка (её проверяет оценщик, о ней решает человек). Обычно русская; у главы из
 * казахского оригинала — казахская (scores.origin = "kk"), а русская строка — её перевод (scores.from = "kk").
 */
export function isMainRow(row: Pick<Row, "lang" | "scores">): boolean {
  const s = (row.scores ?? {}) as { origin?: unknown; from?: unknown };
  if (row.lang === "ru") return s.from !== "kk";
  return s.origin === row.lang;
}

/** Проверки, которые глава не прошла (по одному разу). */
export function failedChecks(row: Pick<BookChapter, "checks">): string[] {
  return [...new Set((row.checks ?? []).filter((c) => c.severity === "fail").map((c) => c.check))];
}

/** Решение человека, если оно о нынешней сборке главы. */
export function activeReview(row: Pick<Row, "source_hash" | "review">): ChapterReview | null {
  const r = row.review;
  if (!r || typeof r !== "object" || (r.show !== "stories" && r.show !== "chapter")) return null;
  return r.hash && r.hash === row.source_hash ? r : null;
}

/**
 * Отклонённую главу можно «всё равно показать главой»: русская строка, текст есть, и ВСЕ отказы — по связности или
 * голосу. Отказа без причины (повтор не удался, глава пустая) или хотя бы одного другого отказа достаточно, чтобы
 * кнопки не было.
 */
export function canShowAnyway(row: Row): boolean {
  if (!isMainRow(row) || row.status !== "rejected" || !row.text?.trim()) return false;
  const fails = failedChecks(row);
  return fails.length > 0 && fails.every((c) => OVERRIDABLE_CHECKS.includes(c));
}

/** Готовую главу можно «показывать рассказами». */
export function canShowAsStories(row: Row): boolean {
  return isMainRow(row) && row.status === "ready";
}

/** Русская глава показывается главой: готова и человек не вернул её к рассказам, или отклонена, но человек её выпустил. */
export function isShownChapter(row: Row): boolean {
  if (!isMainRow(row)) return false;
  const review = activeReview(row);
  if (row.status === "ready") return review?.show !== "stories";
  return review?.show === "chapter" && canShowAnyway(row);
}

export interface ReviewPlan {
  ok: boolean;
  /** Что записать в book_chapters.review (null — снять решение) */
  review: ChapterReview | null;
  message: string;
}

/**
 * Что сделать по кнопке админки. action: stories — «Показывать рассказами», chapter — «Всё равно показать главой»,
 * reset — снять решение. Имя обязательно (кто решил). Недопустимое действие ничего не меняет.
 */
export function planReview(row: Row, action: string, by: string, now = new Date()): ReviewPlan {
  const who = by.trim().replace(/\s+/g, " ").slice(0, 60);
  if (action === "reset") return { ok: true, review: null, message: "Решение снято — глава показывается по проверкам, как раньше." };
  if (!who) return { ok: false, review: row.review ?? null, message: "Напишите, кто решил, — имя сохранится рядом с решением." };
  const base = { by: who, at: now.toISOString(), hash: row.source_hash, was: row.status };
  if (action === "stories") {
    if (!canShowAsStories(row)) return { ok: false, review: row.review ?? null, message: "Рассказами можно показать только готовую главу." };
    return { ok: true, review: { show: "stories", ...base }, message: "Глава будет показана рассказами — на странице семьи и в новом PDF." };
  }
  if (action === "chapter") {
    if (!canShowAnyway(row))
      return { ok: false, review: row.review ?? null, message: "Эту главу показать нельзя: она отклонена не только по связности или голосу." };
    return { ok: true, review: { show: "chapter", ...base }, message: "Глава будет показана главой — на странице семьи и в новом PDF." };
  }
  return { ok: false, review: row.review ?? null, message: "Неизвестное действие." };
}
