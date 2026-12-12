import "server-only";
// S2d (флаг accounts_v1): вход в хранилище кабинета книги. Новая область — только Kysely (SQL_AREAS.cabinet, prod: true):
// без DATABASE_URL кабинета книги нет (страница так и скажет), как и входа по почте (lib/db/auth).
import { DEFAULT_DATA_REGION } from "@/lib/regions";
import { routedRegion } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { isSqlConfigured, sqlFor, type Db } from "@/lib/db/sql";
import { SqlFamilyDeleteRows } from "../family-delete/sql";
import { familyKeysOrNull } from "../keys/server";
import { SqlLifecycleStore } from "../sql/lifecycle";
import { SqlCabinetStore } from "./sql";

export * from "./sql";

/** А2г-2: Kysely кабинета в регионе семьи запроса (без семьи / без regions_v1 — eu, как раньше). */
function cabinetDb(): Db | null {
  const r = familyRegion();
  return isSqlConfigured() || routedRegion(r) !== DEFAULT_DATA_REGION ? sqlFor("cabinet", r) : null;
}

export function cabinetStore(): SqlCabinetStore | null {
  const db = cabinetDb();
  return db ? new SqlCabinetStore(db) : null;
}

/** S4 (флаг mail_lifecycle): письма «по пути семьи» и отписка от напоминаний — та же база кабинета. */
export function lifecycleStore(): SqlLifecycleStore | null {
  const db = cabinetDb();
  return db ? new SqlLifecycleStore(db) : null;
}

/** Строки ядра удаления семьи (lib/db/family-delete) на Kysely — для задания families.deletion_due. */
export function familyDeleteRows(): SqlFamilyDeleteRows | null {
  const db = cabinetDb();
  // А4-2 (#1022): ключ семьи уничтожает сервис ключей процесса (keystore + кэш), если ключи настроены; иначе — keystore
  // этой же базы напрямую (строки удаляются и без KEK)
  return db ? new SqlFamilyDeleteRows(db, familyKeysOrNull()) : null;
}

/**
 * Когда запрошено удаление семьи (или null). Для ссылки семьи: пока удаление запланировано, книга по ссылке не открывается.
 * Ошибка базы — null (ссылка работает как раньше: лучше открыть книгу, чем уронить страницу).
 */
export async function deletionScheduledAt(familyId: string): Promise<string | null> {
  const s = cabinetStore();
  if (!s) return null;
  try {
    return (await s.deletionState(familyId))?.scheduledAt ?? null;
  } catch (e) {
    console.error("[cabinet] удаление:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}
