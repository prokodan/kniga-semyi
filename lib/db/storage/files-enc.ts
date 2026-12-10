// А4-1: включение шифрования файлов семьи (флаг files_enc) — выбор обёртки над адаптером ObjectStore. Без server-only,
// как lib/db/storage/index.ts: порт зовут и CLI-скрипты. Скрипты в GitHub Actions ключей не получают (ADR 0002 §4:
// «KEK в GitHub не кладём») — у них обёртки нет, поведение прежнее.
//
// Окружение (секреты — только Vercel Env):
//   FAMILY_KEK        — KEK, 32 байта (64 hex или base64): оборачивает ключи семей в keystore. Генерация: `openssl rand -hex 32`.
//   FAMILY_KEK_ID     — id этого KEK (по умолчанию env-1); при смене KEK — FAMILY_KEK_PREV + FAMILY_KEK_PREV_ID.
//   MEDIA_URL_SECRET  — подпись ссылок /api/media (≥ 32 знаков). Генерация: `openssl rand -base64 48`.
//   DATABASE_URL      — keystore.family_keys (Kysely; уже есть на Preview для repo_sql и в Production для auth / cabinet).
// Все три есть — обёртка стоит: шифртекст читается всегда, а новые файлы шифруются и ссылки идут через приложение,
// только когда включён флаг files_enc (Production — выключен, Preview — FLAGS_ON=*). Чего-то нет — всё как раньше.
import { parseAccountKey } from "@/lib/auth/crypto";
import { envFlags, isOn } from "@/lib/flags/core";
import { appEnv } from "@/lib/hosting";
import { EncryptedObjectStore } from "./encrypted";
import { parseMediaSecret } from "./media";
import type { ObjectStore } from "./types";

type Env = Record<string, string | undefined>;

export type FilesEncVar = "FAMILY_KEK" | "MEDIA_URL_SECRET" | "DATABASE_URL";

export interface FilesEncState {
  /** Флаг files_enc (окружение). */
  flag: boolean;
  /** Все переменные заданы и годны. */
  configured: boolean;
  /** Каких не хватает (имена, без значений) — для /api/health. */
  missing: FilesEncVar[];
}

export function filesEncState(e: Env = process.env): FilesEncState {
  const missing: FilesEncVar[] = [];
  if (!parseAccountKey(e.FAMILY_KEK)) missing.push("FAMILY_KEK");
  if (!parseMediaSecret(e.MEDIA_URL_SECRET)) missing.push("MEDIA_URL_SECRET");
  if (!e.DATABASE_URL?.trim()) missing.push("DATABASE_URL");
  return { flag: isOn("files_enc", envFlags(appEnv(e), e.FLAGS_ON)), configured: missing.length === 0, missing };
}

/** Ключи семей грузятся лениво: модуль серверный (Kysely), а этот файл зовут и скрипты. */
const loadKeys = async () => (await import("../keys/server")).familyKeysOrNull();

/** Обёртка шифрования над хранилищем, если шифрование настроено; иначе само хранилище. */
export function withFileEncryption(store: ObjectStore, o: { region?: string } = {}, e: Env = process.env): ObjectStore {
  if (store instanceof EncryptedObjectStore) return store;
  const st = filesEncState(e);
  if (!st.configured) return store;
  return new EncryptedObjectStore(store, {
    keys: loadKeys,
    mediaSecret: parseMediaSecret(e.MEDIA_URL_SECRET)!,
    active: st.flag,
    ...(o.region && o.region !== "eu" ? { region: o.region } : {}),
  });
}
