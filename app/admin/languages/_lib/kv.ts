import "server-only";
// Л2e (#1306): маленькое хранилище «ключ → значение» для «Языков» поверх app_settings (порт PlatformStore суперадминки,
// lib/db/staff; Kysely на DATABASE_URL, локально — память). Своей таблицы нет: причины переходов по ступеням (сами ступени — Л2b-1, lang_stages),
// учёт наград носителям. Ключи — с префиксом «l2e.». null — хранилище не настроено (окружение без DATABASE_URL).
// TODO(#1310): учёт наград — в свою таблицу через lib/db, когда Z6 заведёт порт.
import { platformStore } from "@/lib/db/staff";

export const KV_PREFIX = "l2e.";

export function kvReady(): boolean {
  return platformStore() !== null;
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const s = platformStore();
  if (!s) return null;
  const raw = await s.getSetting(KV_PREFIX + key).catch(() => null);
  if (raw === null || raw === "") return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** false — хранилище не настроено. */
export async function kvSet(key: string, value: unknown): Promise<boolean> {
  const s = platformStore();
  if (!s) return false;
  await s.setSetting(KV_PREFIX + key, value === null ? "" : JSON.stringify(value), new Date().toISOString());
  return true;
}
