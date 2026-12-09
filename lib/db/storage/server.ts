// Порт для серверного кода без своего клиента Supabase: Supabase-драйвер берёт клиент из lib/db (`getDbOrNull`),
// S3-драйвер клиента не требует. Отдельный файл — чтобы lib/db/storage/index.ts оставался без `server-only`.
import "server-only";
import { getDbOrNull } from "../index";
import { getObjectStore, getObjectStoreOrNull } from "./index";
import type { ObjectStore } from "./types";

/** Хранилище или null (локально без настройки — вызывающий код живёт на памяти, как при `getDbOrNull() === null`). */
export const objectStoreOrNull = (): ObjectStore | null => getObjectStoreOrNull(getDbOrNull());

/** Хранилище или исключение. */
export const objectStore = (): ObjectStore => getObjectStore(getDbOrNull());
