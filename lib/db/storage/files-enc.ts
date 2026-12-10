// А4-1: включение шифрования файлов семьи (флаг files_enc) — выбор обёртки над адаптером ObjectStore. Без server-only,
// как lib/db/storage/index.ts: порт зовут и CLI-скрипты. Скрипты в GitHub Actions ключей не получают (ADR 0002 §4:
// «KEK в GitHub не кладём») — у них обёртки нет, поведение прежнее.
//
// Окружение (секреты — только Vercel Env):
//   FAMILY_KEK        — KEK, 32 байта (64 hex или base64): оборачивает ключи семей в keystore. Генерация: `openssl rand -hex 32`.
//   FAMILY_KEK_ID     — id этого KEK (по умолчанию env-1); при смене KEK — FAMILY_KEK_PREV + FAMILY_KEK_PREV_ID.
//   MEDIA_URL_SECRET  — подпись ссылок /api/media (≥ 32 знаков). Генерация: `openssl rand -base64 48`.
//   DATABASE_URL      — keystore.family_keys (Kysely; уже есть на Preview для repo_sql и в Production для auth / cabinet).
// А4-2 (#1020): у региона данных (не eu) KEK и keystore свои — `<ПРЕФИКС>FAMILY_KEK`, `<ПРЕФИКС>DATABASE_URL` (KZ1_…);
//   MEDIA_URL_SECRET общий (подпись ссылок приложения). Ключ семьи берётся только из базы её региона (lib/db/keys/server).
// Все три есть — обёртка стоит: шифртекст читается всегда, а новые файлы шифруются и ссылки идут через приложение,
// только когда включён флаг files_enc (Production — выключен, Preview — FLAGS_ON=*). Чего-то нет — всё как раньше.
import { parseAccountKey } from "@/lib/auth/crypto";
import { envFlags, isOn } from "@/lib/flags/core";
import { appEnv } from "@/lib/hosting";
import { DEFAULT_DATA_REGION, regionEnvName, regionInfo } from "@/lib/regions/registry";
import { EncryptedObjectStore } from "./encrypted";
import { parseMediaSecret } from "./media";
import type { ObjectStore } from "./types";

type Env = Record<string, string | undefined>;

export type FilesEncVar = string;

export interface FilesEncState {
  /** Флаг files_enc (окружение). */
  flag: boolean;
  /** Все переменные заданы и годны. */
  configured: boolean;
  /** Каких не хватает (имена, без значений) — для /api/health. */
  missing: FilesEncVar[];
  /** Флаг включён и всё настроено: новые файлы шифруются, ссылки идут через приложение. */
  active: boolean;
}

/** Имя переменной региона (eu — без префикса, kz1 — KZ1_…). Неизвестный регион — ошибка, а не молча eu. */
export function regionVar(region: string | null | undefined, name: string): string {
  const info = regionInfo(region || DEFAULT_DATA_REGION);
  if (!info) throw new Error(`files_enc: неизвестный регион данных «${region}»`);
  return regionEnvName(info, name);
}

export function filesEncState(e: Env = process.env, region?: string | null): FilesEncState {
  const missing: FilesEncVar[] = [];
  const kek = regionVar(region, "FAMILY_KEK");
  if (!parseAccountKey(e[kek])) missing.push(kek);
  if (!parseMediaSecret(e.MEDIA_URL_SECRET)) missing.push("MEDIA_URL_SECRET");
  const db = regionVar(region, "DATABASE_URL");
  if (!e[db]?.trim() && !(db === "DATABASE_URL" && e.KEYSTORE_DATABASE_URL?.trim())) missing.push(db);
  const flag = isOn("files_enc", envFlags(appEnv(e), e.FLAGS_ON));
  return { flag, configured: missing.length === 0, missing, active: flag && missing.length === 0 };
}

/** Шифрование файлов семьи действует (флаг + ключи) — для мест, где от этого зависит путь файла (озвучка семьи, #1021). */
export const filesEncActive = (e: Env = process.env, region?: string | null): boolean => filesEncState(e, region).active;

/** Ключи семей региона грузятся лениво: модуль серверный (Kysely), а этот файл зовут и скрипты. */
const loadKeys = (region: string | undefined) => async () => (await import("../keys/server")).familyKeysFor(region ?? "eu");

/** Обёртка шифрования над хранилищем, если шифрование настроено; иначе само хранилище. */
export function withFileEncryption(store: ObjectStore, o: { region?: string } = {}, e: Env = process.env): ObjectStore {
  if (store instanceof EncryptedObjectStore) return store;
  const st = filesEncState(e, o.region);
  if (!st.configured) return store;
  return new EncryptedObjectStore(store, {
    keys: loadKeys(o.region),
    mediaSecret: parseMediaSecret(e.MEDIA_URL_SECRET)!,
    active: st.flag,
    ...(o.region && o.region !== "eu" ? { region: o.region } : {}),
  });
}
