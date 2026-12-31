import "server-only";
// Ф3 (#2170, флаг book_photos_v1): фото книги для вёрстки — какое фото у какой главы, описание на языках книги и файл по запросу. Правила места
// и «одно печатное на главу» — Ф1 (lib/photos). Флаг выключен — ни одного запроса, вход книги прежний.
import { createHash } from "node:crypto";
import { profileOf, type Edition } from "@/content/editions";
import { bookPhotoStore } from "@/lib/db/book-photos";
import { captionIn, photosBySlot } from "@/lib/photos/rules";
import { photoBytes, photosOnFor } from "@/lib/photos/server";
import type { BookPhoto } from "@/lib/photos/types";
import { LIFE_BLOCKS, type BookLang, type Family, type LifeBlock } from "@/lib/types";
import { headOf } from "../assemble/edition";
import { familyEdition } from "../assemble/edition-db";
import type { BookPhotoInput, PhotoPlace } from "./photos";

type PhotoBook = Pick<Family, "id" | "labs" | "source" | "book_langs">;

const isBlock = (id: string): id is LifeBlock => (LIFE_BLOCKS as readonly string[]).includes(id);

/** Место фото (lib/photos/slots.ts) → глава PDF: у главы из нескольких разделов — её «голова», под ней книга и печатает рассказы. */
export function placeOf(slot: string, edition: Edition | null): PhotoPlace | null {
  if (slot === "grandkids_ask") return "kin";
  if (slot === "family_voices") return "voices";
  const profile = profileOf(edition);
  const block = profile?.chapters.find((c) => c.id === slot)?.blocks[0] ?? (isBlock(slot) ? slot : null);
  return block && headOf(profile, block);
}

/** Строки фото читаем строго: сбой базы — ошибка сборки (она повторится), а не книга, которая молча вышла без фото. */
async function printed(family: PhotoBook): Promise<{ at: PhotoPlace; photo: BookPhoto }[]> {
  if (!photosOnFor(family)) return [];
  const rows = await bookPhotoStore()?.list(family.id);
  if (!rows?.length) return [];
  const edition = await familyEdition(family);
  return [...photosBySlot(rows, edition)].flatMap(([slot, s]) => {
    const at = s.print && placeOf(slot, edition);
    return at ? [{ at, photo: s.print! }] : [];
  });
}

/** Печатные фото глав для BookInput.photos. langs — языки книги; описание на втором языке — перевод, его нет — остаётся одно, семейное. */
export async function bookPhotos(family: PhotoBook, langs: readonly BookLang[]): Promise<BookPhotoInput[]> {
  return (await printed(family)).map(({ at, photo: p }) => ({
    at,
    sha256: p.sha256,
    width: p.width,
    height: p.height,
    captions: [...new Set((langs.length ? langs : (["ru"] as const)).slice(0, 2).map((l) => captionIn(p, l)))].filter((c): c is string => Boolean(c)),
    ...(p.storyteller_id ? { teller: p.storyteller_id } : {}),
    load: (size) => photoBytes(family.id, p.id, size),
  }));
}

/** Перед сборкой: описания, у которых ещё нет перевода на второй язык книги (при сохранении ИИ был занят). Сбой — в книге слова семьи. */
export async function translatePhotoCaptions(family: PhotoBook & Pick<Family, "labs">, langs: readonly BookLang[], deadline: number): Promise<void> {
  try {
    const need = (await printed(family)).filter(({ photo: p }) => p.caption && langs.slice(0, 2).some((l) => l !== p.caption_lang && !p.captions[l]));
    if (!need.length) return;
    const { translateCaption } = await import("@/lib/photos/caption");
    await Promise.all(need.map(({ photo }) => translateCaption(family, photo.id, deadline)));
  } catch (e) {
    console.warn(`[book] ${family.id.slice(0, 8)}: переводы описаний фото — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
  }
}

// ---------------- «главы обновились» ----------------

/** Подпись фото книги: какое фото в какой главе и с каким описанием. Фото нет — пустая строка. */
export const photosSignature = (photos: readonly BookPhotoInput[]): string =>
  photos.length ? createHash("sha256").update(JSON.stringify(photos.map((p) => [p.at, p.sha256, p.captions]))).digest("hex").slice(0, 16) : "";

/**
 * Подпись фото едет вместе с подписью глав (books.cover.assembled, #517) — её и так несут обе сборки, обычная и фоновая. Фото нет — строка
 * прежняя. «-» — подписи глав у книги нет.
 */
export const withPhotos = (chapters: string | null, photos: string): string | null => (photos ? `${chapters ?? "-"}#${photos}` : chapters);

export function splitPhotos(signature: string | null): { chapters: string | null; photos: string } {
  if (!signature?.includes("#")) return { chapters: signature, photos: "" };
  const [chapters = "-", photos = ""] = signature.split("#");
  return { chapters: chapters === "-" ? null : chapters, photos };
}
