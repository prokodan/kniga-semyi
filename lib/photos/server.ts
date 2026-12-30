import "server-only";
// Ф1 (#2166, флаг book_photos_v1): фото у глав — сервис для ручек, страниц, рассказа по снимку (Ф2) и книги (Ф3). Строки — lib/db/book-photos
// (регион семьи), файлы — бакет photos под папкой семьи: шифруются её ключом и показываются только через сервер.
import { createHash, randomUUID } from "node:crypto";
import type { Edition } from "@/content/editions";
import { familyEdition } from "@/lib/book/assemble/edition-db";
import { BUCKETS } from "@/lib/db";
import { bookPhotoStore } from "@/lib/db/book-photos";
import { MemoryObjectStore, type ObjectStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { getBytes } from "@/lib/db/storage/types";
import { appEnvRaw } from "@/lib/hosting";
import type { FamilySource } from "@/lib/source-rules";
import { photoFiles } from "./image";
import { bookPhotosOn } from "./on";
import { PER_SLOT, photoPaths, photosBySlot, UPLOAD_MAX_BYTES, type SlotPhotos } from "./rules";
import { isPhotoSlot, slotInEdition } from "./slots";
import type { BookPhotoStore } from "./store";
import type { BookPhoto } from "./types";

export const PHOTO_BUCKET = BUCKETS.photos;

export type PhotosErrorCode = "off" | "bad_photo" | "too_small" | "too_big" | "slot" | "full" | "elsewhere" | "not_found" | "caption" | "bad_audio" | "unavailable";

export class PhotosError extends Error {
  constructor(readonly code: PhotosErrorCode) {
    super(code);
    this.name = "PhotosError";
  }
}

export interface PhotoFamily {
  id: string;
  labs?: readonly string[] | null;
  source: FamilySource;
}

export const photosOnFor = (f: PhotoFamily): boolean => bookPhotosOn({ familyId: f.id, labs: [...(f.labs ?? [])] });

function rows(): BookPhotoStore {
  const s = bookPhotoStore();
  if (!s) throw new PhotosError("unavailable");
  return s;
}

const g = globalThis as { __bookPhotoFiles?: MemoryObjectStore };

/** Хранилище файлов региона семьи; без настройки — вне Production память процесса (локально, e2e). */
function files(): ObjectStore {
  const s = objectStoreOrNull();
  if (s) return s;
  if (appEnvRaw() === "production") throw new PhotosError("unavailable");
  return (g.__bookPhotoFiles ??= new MemoryObjectStore());
}

/** Все живые фото книги (старые первыми). Хранилища нет — пусто: страница книги от фото не падает. */
export async function familyPhotos(familyId: string): Promise<BookPhoto[]> {
  try {
    return (await bookPhotoStore()?.list(familyId)) ?? [];
  } catch (e) {
    console.warn(`[photos] ${familyId.slice(0, 8)}: ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return [];
  }
}

/** Фото по главам версии книги: что печатается (Ф3) и что рядом на сайте. */
export async function photosForBook(family: PhotoFamily): Promise<{ edition: Edition | null; slots: Map<string, SlotPhotos> }> {
  const edition = await familyEdition(family);
  return { edition, slots: photosBySlot(await familyPhotos(family.id), edition) };
}

/** Файл фото, расшифрованный: screen — для экрана, print — для книги. null — фото этой книги с таким id нет. */
export async function photoBytes(familyId: string, id: string, size: "screen" | "print"): Promise<Uint8Array | null> {
  const p = await rows().get(familyId, id);
  if (!p) return null;
  return (await getBytes(files(), PHOTO_BUCKET, size === "print" ? p.print_path : p.screen_path))?.bytes ?? null;
}

/**
 * Книгу дополнили — места прежних фото переносим в главы новой версии до любой правки: иначе «одно печатное на главу» считалось бы
 * отдельно для «Детства и юности» и для «Детства». Порядок — от старых к новым, как показывает photosBySlot.
 */
async function moveToEdition(s: BookPhotoStore, familyId: string, edition: Edition | null): Promise<void> {
  for (const p of await s.list(familyId)) {
    const to = p.slot && slotInEdition(p.slot, edition);
    if (to && to !== p.slot) await s.place(familyId, p.id, to, "keep");
  }
}

/** Убрать файлы и строку снятого фото. Не вышло — доделает photos.sweep. */
async function wipe(s: BookPhotoStore, p: Pick<BookPhoto, "id" | "family_id" | "screen_path" | "print_path">): Promise<void> {
  try {
    await files().delete(PHOTO_BUCKET, [p.screen_path, p.print_path]);
    await s.purge(p.family_id, p.id);
  } catch (e) {
    console.warn(`[photos] ${p.family_id.slice(0, 8)}: файлы фото уберём позже — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`);
  }
}

export interface NewPhoto {
  family: PhotoFamily;
  bytes: Uint8Array;
  /** Глава; null — фото к рассказу (Ф2), место появится вместе с главой */
  slot: string | null;
  /** Рассказ, запись и рассказчик снимка (Ф2) */
  story?: Partial<Pick<BookPhoto, "story_id" | "session_id" | "storyteller_id">>;
}

/**
 * Сохранить фото. Повтор той же загрузки (связь оборвалась после записи) узнаём по содержимому: вернём прежнее фото, второго не будет.
 * Первое фото главы сразу печатается, второе ждёт выбора семьи.
 */
export async function savePhoto(n: NewPhoto): Promise<{ photo: BookPhoto; repeated: boolean }> {
  const familyId = n.family.id;
  if (n.bytes.length > UPLOAD_MAX_BYTES) throw new PhotosError("too_big");
  const edition = await familyEdition(n.family);
  if (n.slot !== null && !isPhotoSlot(edition, n.slot)) throw new PhotosError("slot");
  const s = rows();
  await moveToEdition(s, familyId, edition);
  const sha256 = createHash("sha256").update(n.bytes).digest("hex");
  const was = await s.bySha(familyId, sha256);
  if (was) return again(was, n.slot);
  const img = await photoFiles(n.bytes);
  if (!img.ok) throw new PhotosError(img.code);
  const id = randomUUID();
  const path = photoPaths(familyId, id);
  await s.begin({
    id,
    family_id: familyId,
    slot: n.slot,
    screen_path: path.screen,
    print_path: path.print,
    width: img.width,
    height: img.height,
    bytes: img.screen.length + img.print.length,
    sha256,
    ...n.story,
  });
  const f = files();
  const o = { contentType: "image/jpeg", familyId };
  await Promise.all([f.put(PHOTO_BUCKET, path.screen, img.screen, o), f.put(PHOTO_BUCKET, path.print, img.print, o)]);
  const r = await s.activate(familyId, id, { perSlot: PER_SLOT });
  if (r.ok && !r.same) return { photo: r.photo, repeated: false };
  await wipe(s, { id, family_id: familyId, screen_path: path.screen, print_path: path.print });
  if (r.ok) return again(r.photo, n.slot);
  throw new PhotosError(r.code === "full" ? "full" : "unavailable");
}

/** Такой снимок в книге уже есть: в этой же главе — это повтор загрузки, в другой — говорим семье. */
function again(p: BookPhoto, slot: string | null): { photo: BookPhoto; repeated: boolean } {
  if (slot !== null && p.slot !== slot) throw new PhotosError("elsewhere");
  return { photo: p, repeated: true };
}

/** Печатать это фото в его главе; прежнее остаётся на сайте. */
export async function printPhoto(family: PhotoFamily, id: string): Promise<void> {
  const s = rows();
  await moveToEdition(s, family.id, await familyEdition(family));
  if (!(await s.print(family.id, id))) throw new PhotosError("not_found");
}

/** Убрать фото из книги: строка и описание — сразу, файлы — следом. */
export async function removePhoto(familyId: string, id: string): Promise<void> {
  const s = rows();
  const p = await s.remove(familyId, id);
  if (!p) throw new PhotosError("not_found");
  await wipe(s, p);
}

/** Сколько снятое фото ждёт уборки: загрузка, которая ещё идёт, старше часа не бывает. */
export const SWEEP_AFTER_MS = 60 * 60_000;

/** Уборка региона: файлы и строки снятых и недогруженных фото. Файлы удалить не вышло — строка остаётся до следующего раза. */
export async function sweepPhotos(d: { rows: BookPhotoStore; files: ObjectStore; now: number; deadline?: number; limit?: number }): Promise<{ removed: number; failed: number }> {
  const out = { removed: 0, failed: 0 };
  for (const p of await d.rows.removed(new Date(d.now - SWEEP_AFTER_MS), d.limit ?? 200)) {
    if (d.deadline && Date.now() > d.deadline) break;
    try {
      await d.files.delete(PHOTO_BUCKET, [p.screen_path, p.print_path]);
      await d.rows.purge(p.family_id, p.id);
      out.removed++;
    } catch {
      out.failed++;
    }
  }
  return out;
}
