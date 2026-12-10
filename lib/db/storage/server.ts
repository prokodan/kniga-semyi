// Порт для серверного кода без своего клиента Supabase: Supabase-драйвер берёт клиент из lib/db (`getDbOrNull`),
// S3-драйвер клиента не требует. Отдельный файл — чтобы lib/db/storage/index.ts оставался без `server-only`.
import "server-only";
import { DEFAULT_DATA_REGION, regionEnvSource, regionInfo } from "@/lib/regions";
import { getDbFor, getDbOrNull, routedRegion } from "../index";
import { filesEncState, getObjectStore, getObjectStoreOrNull, s3ConfigFromEnv, storageDriver, S3ObjectStore, SupabaseObjectStore, withFileEncryption } from "./index";
import type { ObjectStore } from "./types";

/** Хранилище или null (локально без настройки — вызывающий код живёт на памяти, как при `getDbOrNull() === null`). */
export const objectStoreOrNull = (): ObjectStore | null => getObjectStoreOrNull(getDbOrNull());

/** Хранилище или исключение. */
export const objectStore = (): ObjectStore => getObjectStore(getDbOrNull());

const regionS3 = new Map<string, S3ObjectStore>();

/**
 * А2г: хранилище региона данных семьи (`families.data_region`). Флаг regions_v1 выключен или регион eu — objectStore(),
 * как раньше. Иначе драйвер и S3 — из окружения региона (`KZ1_STORAGE_DRIVER`, `KZ1_S3_*`); supabase-драйвер — проект
 * региона (getDbFor). Регион не настроен — RegionUnavailableError из getDbFor или ошибка «S3 не настроен».
 */
export function objectStoreFor(dataRegion: string | null | undefined): ObjectStore {
  const id = routedRegion(dataRegion);
  if (id === DEFAULT_DATA_REGION) return objectStore();
  const db = getDbFor(id); // проверка «регион активен и настроен»
  const src = regionEnvSource(regionInfo(id)!, process.env);
  if (storageDriver(src) === "s3") {
    const cfg = s3ConfigFromEnv(src);
    if (!cfg) throw new Error(`Хранилище региона ${id} не настроено: нужны ${id.toUpperCase()}_S3_ENDPOINT, _S3_ACCESS_KEY_ID, _S3_SECRET_ACCESS_KEY`);
    let s = regionS3.get(id);
    if (!s) regionS3.set(id, (s = new S3ObjectStore(cfg)));
    return withFileEncryption(s, { region: id });
  }
  return withFileEncryption(new SupabaseObjectStore(db, { stream: filesEncState().configured }), { region: id });
}
