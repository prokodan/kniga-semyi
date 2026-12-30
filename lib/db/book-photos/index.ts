import "server-only";
// Ф1 (#2166, флаг book_photos_v1): вход в хранилище фото у глав. Область новая — только Kysely, база региона семьи запроса. Без DATABASE_URL:
// вне Production — общая память печати (../print/memory.ts), в Production — null (фото «пока недоступны»).
import { familyRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import type { BookPhotoStore } from "@/lib/photos/store";
import { printMemory } from "../print/memory";
import { MemoryBookPhotos } from "./memory";
import { SqlBookPhotos } from "./sql";

/** region — для фоновых заданий; в запросе семьи не нужен. */
export function bookPhotoStore(region: string | null | undefined = familyRegion()): BookPhotoStore | null {
  const db = sqlFor("bookPhotos", region);
  if (db) return new SqlBookPhotos(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryBookPhotos(printMemory());
}
