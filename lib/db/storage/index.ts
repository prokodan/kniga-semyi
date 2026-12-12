// Порт ObjectStore: выбор адаптера по STORAGE_DRIVER (supabase — по умолчанию | s3). ADR 0001 §2.2, чат А3а.
// Без `import "server-only"`, как lib/db/ai-cache.ts: порт зовут и CLI-скрипты; в клиентские компоненты не тащить.
//
// STORAGE_DRIVER=s3 — окружение: S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY (обязательны), S3_REGION
// (по умолчанию us-east-1), S3_BUCKET_PREFIX, S3_FORCE_PATH_STYLE (по умолчанию true; false — «виртуальный хост»),
// S3_PUBLIC_BASE_URL (база ссылок бакета voice-public). Бакеты — те же шесть (`BUCKETS`), создаёт их оператор.
import type { SupabaseClient } from "@supabase/supabase-js";
import { filesEncGuard, withFileEncryption } from "./files-enc";
import { S3ObjectStore, type S3Config } from "./s3";
import { SupabaseObjectStore } from "./supabase";
import type { ObjectStore } from "./types";

export * from "./types";
export { EncryptedObjectStore, isEncryptedStore, isFamilyObject, familyOfPath, FAMILY_BUCKETS, PATH_SCOPED_BUCKETS, MEDIA_LINK_MAX_TTL_SEC } from "./encrypted";
export { filesEncActive, filesEncGuard, filesEncState, withFileEncryption, type FilesEncState } from "./files-enc";
export { MemoryObjectStore } from "./memory";
export { S3ObjectStore, type S3Config } from "./s3";
export { SupabaseObjectStore } from "./supabase";

export type ConfiguredDriver = "supabase" | "s3";

export function storageDriver(e: Record<string, string | undefined> = process.env): ConfiguredDriver {
  const v = (e.STORAGE_DRIVER ?? "").trim().toLowerCase();
  if (!v || v === "supabase") return "supabase";
  if (v === "s3") return "s3";
  throw new Error(`STORAGE_DRIVER: «${v}» — допустимо supabase | s3`);
}

/** Настройки S3 из окружения; null — не хватает обязательных. */
export function s3ConfigFromEnv(e: Record<string, string | undefined> = process.env): S3Config | null {
  const t = (k: string) => e[k]?.trim() || undefined;
  const endpoint = t("S3_ENDPOINT");
  const accessKeyId = t("S3_ACCESS_KEY_ID");
  const secretAccessKey = t("S3_SECRET_ACCESS_KEY");
  if (!endpoint || !accessKeyId || !secretAccessKey) return null;
  return {
    endpoint,
    region: t("S3_REGION") ?? "us-east-1",
    accessKeyId,
    secretAccessKey,
    bucketPrefix: t("S3_BUCKET_PREFIX") ?? "",
    forcePathStyle: (t("S3_FORCE_PATH_STYLE") ?? "true").toLowerCase() !== "false",
    publicBaseUrl: t("S3_PUBLIC_BASE_URL"),
  };
}

let s3: S3ObjectStore | null = null;

/**
 * Хранилище или null — не настроено (локальный режим без базы / без S3: вызывающий код, как раньше при
 * `getDbOrNull() === null`, живёт на памяти). `db` — клиент Supabase вызывающего (скрипты с двумя проектами,
 * классы с полем db, тесты с подменой); у S3-драйвера он не нужен. Серверный код без своего клиента зовёт
 * `objectStore()` из ./server — там клиент берётся из lib/db.
 */
export function getObjectStoreOrNull(db?: SupabaseClient | null): ObjectStore | null {
  // А4-1: шифрование файлов семьи настроено (FAMILY_KEK, MEDIA_URL_SECRET, DATABASE_URL) — обёртка над адаптером (./files-enc)
  if (storageDriver() === "s3") {
    const cfg = s3ConfigFromEnv();
    if (!cfg) return null;
    return withFileEncryption((s3 ??= new S3ObjectStore(cfg)));
  }
  return db ? withFileEncryption(new SupabaseObjectStore(db, { stream: filesEncGuard() })) : null;
}

/** Хранилище или исключение — для мест, где без файлов работать нельзя. */
export function getObjectStore(db?: SupabaseClient | null): ObjectStore {
  const store = getObjectStoreOrNull(db);
  if (!store) {
    throw new Error(
      storageDriver() === "s3"
        ? "Хранилище не настроено: нужны S3_ENDPOINT, S3_ACCESS_KEY_ID и S3_SECRET_ACCESS_KEY"
        : "Supabase не настроен: нужны NEXT_PUBLIC_SUPABASE_URL и SUPABASE_SERVICE_ROLE_KEY",
    );
  }
  return store;
}

/** Только для тестов: сбросить кэш S3-адаптера после смены окружения. */
export function resetObjectStoreForTests(): void {
  s3 = null;
}
