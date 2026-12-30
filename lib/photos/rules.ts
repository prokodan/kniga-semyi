// Ф1 (#2166, docs/v3/PRINT.md §9): правила фото у глав — чистый модуль для сервера, браузера и книги. Место фото = глава или раздел версии
// (./slots.ts); в печати у места одно фото, остальные этой же главы видны на сайте — семья выбирает, какое печатать.
import type { Edition } from "@/content/editions";
import { photoSlots, slotInEdition } from "./slots";
import { CAPTION_MAX, type BookPhoto } from "./types";

/** Тело запроса у хостинга — до 4,5 МБ: телефон ужимает сильнее, пока снимок не влезет */
export const UPLOAD_MAX_BYTES = 4_000_000;
/** Меньше по короткой стороне — не фото для книги (значок, обрывок) */
export const PHOTO_MIN_SIDE = 200;
/** Длинная сторона, при которой фото шириной в полосу книги печатается чётко (≈ 200 точек на дюйм). Меньше — предупреждаем при загрузке */
export const PRINT_GOOD_SIDE = 1_200;
/** Сколько фото одной главы лежит в книге на сайте без рассказа: то, что печатаем, и второе на выбор */
export const PER_SLOT = 2;

/** Диктовка описания: минуты хватает с запасом, запись не хранится */
export const DICTATE_MAX_SEC = 60;
export const DICTATE_MAX_BYTES = 3_000_000;

export const lowForPrint = (p: Pick<BookPhoto, "width" | "height">): boolean => Math.max(p.width, p.height) < PRINT_GOOD_SIDE;

/** Пути файлов в бакете photos — под папкой семьи: шифруются её ключом и уходят вместе с книгой. */
export const photoPaths = (familyId: string, id: string) => ({ screen: `${familyId}/book/${id}/screen.jpg`, print: `${familyId}/book/${id}/print.jpg` });

/** Описание: одна строка без лишних пробелов; пусто — null. Длиннее CAPTION_MAX — тоже null в `ok: false`. */
export function cleanCaption(raw: unknown): { ok: true; text: string | null } | { ok: false } {
  if (raw === null || raw === undefined) return { ok: true, text: null };
  if (typeof raw !== "string") return { ok: false };
  const text = raw.replace(/[\p{Cc}\p{Cf}\s]+/gu, " ").trim();
  if ([...text].length > CAPTION_MAX || text.length > CAPTION_MAX) return { ok: false };
  return { ok: true, text: text || null };
}

/** Надиктованное длиннее предела — режем по слову, без «…»: слов мы не добавляем. */
export function fitCaption(raw: string): string {
  const text = raw.replace(/\s+/g, " ").trim();
  if (text.length <= CAPTION_MAX) return text;
  const cut = text.slice(0, CAPTION_MAX + 1);
  const at = cut.lastIndexOf(" ");
  return (at > CAPTION_MAX / 2 ? cut.slice(0, at) : text.slice(0, CAPTION_MAX)).replace(/[\s,;:–—-]+$/u, "");
}

/** Описание на языке книги: перевод, если он есть, иначе — как написала семья. */
export const captionIn = (p: Pick<BookPhoto, "caption" | "caption_lang" | "captions">, lang: string): string | null =>
  p.caption === null ? null : p.caption_lang === lang ? p.caption : p.captions[lang]?.trim() || p.caption;

export interface SlotPhotos {
  /** Печатается в этой главе */
  print: BookPhoto | null;
  /** Остальные фото главы: на сайте, без печати */
  others: BookPhoto[];
}

/**
 * Фото по местам версии книги: место берём через slotInEdition (книгу дополнили — «Детство и юность» стало «Детством»). Два печатных фото
 * пришли в одно место — печатается добавленное раньше. Фото без места (рассказ ещё не в главе) сюда не попадают.
 */
export function photosBySlot(photos: readonly BookPhoto[], edition: Edition | null): Map<string, SlotPhotos> {
  const out = new Map<string, SlotPhotos>(photoSlots(edition).map((s) => [s.id, { print: null, others: [] }]));
  for (const p of [...photos].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id))) {
    const at = p.slot && !p.removed_at ? out.get(slotInEdition(p.slot, edition) ?? "") : undefined;
    if (!at) continue;
    if (p.in_print && !at.print) at.print = p;
    else at.others.push(p);
  }
  return out;
}

/** Что видит браузер семьи: без путей файлов, отпечатка и id рассказа. */
export interface PhotoView {
  id: string;
  slot: string | null;
  inPrint: boolean;
  width: number;
  height: number;
  /** Мало точек для печати */
  low: boolean;
  caption: string | null;
  captionLang: string | null;
  captions: Record<string, string>;
  /** Пришло с рассказом по снимку (Ф2): место «второго фото» главы не занимает */
  story: boolean;
}

/** Есть ли у главы место для ещё одного фото семьи */
export const canAddPhoto = (photos: readonly Pick<PhotoView, "story">[]): boolean => photos.filter((p) => !p.story).length < PER_SLOT;

export const photoView = (p: BookPhoto): PhotoView => ({
  id: p.id,
  slot: p.slot,
  inPrint: p.in_print,
  width: p.width,
  height: p.height,
  low: lowForPrint(p),
  caption: p.caption,
  captionLang: p.caption_lang,
  captions: p.captions,
  story: p.story_id !== null,
});
