import "server-only";
// А4-1: ключи семей из окружения. KEK — FAMILY_KEK (32 байта: 64 hex или base64), его id — FAMILY_KEK_ID (по умолчанию
// env-1; при смене KEK прежний — FAMILY_KEK_PREV + FAMILY_KEK_PREV_ID, чтобы старые обёртки открывались до rewrap).
// Keystore — keystore.family_keys через DATABASE_URL (область keys, prod: true). Чего-то нет — null: шифрование «не настроено».
import { createHash } from "node:crypto";
import { parseAccountKey } from "@/lib/auth/crypto";
import { sqlFor } from "../sql";
import { EnvKms, FamilyKeys } from "./index";
import { SqlKeyStore } from "./sql";

export { FamilyKeyError, FamilyKeys } from "./index";

const g = globalThis as { __familyKeys?: { keys: FamilyKeys; sig: string } };

/** Ключи семей или null (нет FAMILY_KEK или DATABASE_URL). Один сервис на процесс — общий кэш ключей. */
export function familyKeysOrNull(e: Record<string, string | undefined> = process.env): FamilyKeys | null {
  const kek = parseAccountKey(e.FAMILY_KEK);
  const db = kek ? sqlFor("keys") : null;
  if (!kek || !db) return null;
  const kekId = e.FAMILY_KEK_ID?.trim() || "env-1";
  const prev = parseAccountKey(e.FAMILY_KEK_PREV);
  const prevId = e.FAMILY_KEK_PREV_ID?.trim();
  // отпечаток настройки (только в памяти процесса): сменился KEK или его id — новый сервис (тесты, горячая перезагрузка)
  const sig = createHash("sha256").update(`${kekId}|${prevId ?? ""}|`).update(kek).update(prev ?? new Uint8Array(0)).digest("hex");
  if (g.__familyKeys?.sig === sig) return g.__familyKeys.keys;
  const keys = new FamilyKeys(new SqlKeyStore(db), new EnvKms(kek, kekId, prev && prevId ? { [prevId]: prev } : {}));
  g.__familyKeys = { keys, sig };
  return keys;
}

/**
 * Уничтожить ключ семьи (ADR 0002 §5 шаг 2): после этого её зашифрованные файлы не читаются ни приложением, ни из копии
 * хранилища. Ключей нет / шифрование не настроено — 0. Подключение к удалению семьи — E4 (issue в PR А4-1).
 */
export async function destroyFamilyKey(familyId: string): Promise<number> {
  return (await familyKeysOrNull()?.destroy(familyId)) ?? 0;
}
