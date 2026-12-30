// Ф1 (#2166, флаг book_photos_v1): общее ручек фото у глав — флаг, ответы ошибок на языке интерфейса.
import "server-only";
import { AccessError, type FamilyView } from "@/lib/db/access";
import { AiUnavailableError } from "@/lib/ai/types";
import { apiT } from "@/app/api/_lib/t";
import { photosOnFor, PhotosError, type PhotosErrorCode } from "@/lib/photos/server";
import { errorResponse, ok } from "../../_family/http";

/** Фото выключены семье — 404, как будто ручки нет. */
export async function photosGate(family: FamilyView["family"]): Promise<void> {
  if (!photosOnFor(family)) throw new AccessError("not_found", (await apiT())("ph.err.off"));
}

const STATUS: Record<PhotosErrorCode, number> = {
  off: 404,
  bad_photo: 400,
  too_small: 400,
  too_big: 413,
  slot: 400,
  full: 409,
  elsewhere: 409,
  not_found: 404,
  caption: 400,
  bad_audio: 400,
  unavailable: 503,
};

export async function photosError(e: unknown) {
  if (e instanceof AiUnavailableError) return ok({ error: "unavailable", message: (await apiT())("ph.err.bad_audio") }, 503);
  if (e instanceof PhotosError) return ok({ error: e.code, message: (await apiT())(`ph.err.${e.code}`) }, STATUS[e.code]);
  return errorResponse(e);
}

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** id из адреса; не id — «не найдено», до базы не доходит. */
export function photoId(raw: string): string {
  if (!ID.test(raw)) throw new PhotosError("not_found");
  return raw;
}
