import "server-only";
// А6-1: запись семьи закрыта, пока идёт копия в другой регион (families.write_locked_at), и навсегда — в старой копии после
// переезда (до её уничтожения). Чтение открыто. Проверяют вход в ручки семьи (lib/authz/server: действие ≠ read → 423
// «Книга переезжает») и страницы записи / оплаты / допов / согласия (toFamilyRegion → экран /moving).
// Флаг regions_v1 выключен или у базы нет DATABASE_URL (переезда без Kysely не бывает) — проверки нет, ровно как раньше.
import { regionsRouting } from "@/lib/db";
import { familyIdByToken } from "@/lib/db/access";
import { AccessError } from "@/lib/db/family/types";
import { movedTo, writeLockedAt } from "@/lib/db/move/rows";
import { familyRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import { MOVING_TEXT } from "./types";

/** Запись закрыта на время переезда: ручки отвечают 423 (app/api/_family/http.ts), страницы — экран «Книга переезжает». */
export class FamilyMovingError extends AccessError {
  readonly moving = true;
  constructor() {
    super("forbidden", MOVING_TEXT);
    this.name = "FamilyMovingError";
  }
}

/** Закрыта ли запись семьи (в базе региона семьи этого запроса). Сбой чтения — «открыта» (как без переезда). */
export async function familyWriteLocked(familyId: string): Promise<boolean> {
  if (!regionsRouting()) return false;
  try {
    const db = sqlFor("move", familyRegion());
    if (!db) return false;
    return (await writeLockedAt(db, familyId)) !== null;
  } catch {
    return false;
  }
}

/** Бросает FamilyMovingError, если действие пишет (не read), а запись семьи закрыта. */
export async function assertFamilyWritable(familyId: string, action: string): Promise<void> {
  if (action === "read") return;
  if (await familyWriteLocked(familyId)) throw new FamilyMovingError();
}

/** Запись семьи по этой ссылке закрыта (страница уводит на экран «Книга переезжает»). Любой сбой — «открыта». */
export async function familyMovingByToken(token: string): Promise<boolean> {
  if (!regionsRouting()) return false;
  try {
    const familyId = await familyIdByToken(token);
    return familyId ? await familyWriteLocked(familyId) : false;
  } catch {
    return false;
  }
}

/**
 * А6-2 (#1117): семья по этой ссылке переехала из региона этой базы (старая копия, families.moved_to) — регион, куда.
 * Нужна, пока кэш поиска индекса (60 с) в этом процессе ещё ведёт сюда. Флаг выключен, нет базы или сбой — null.
 */
export async function familyMovedToByToken(token: string): Promise<string | null> {
  if (!regionsRouting()) return null;
  try {
    const familyId = await familyIdByToken(token);
    if (!familyId) return null;
    const db = sqlFor("move", familyRegion());
    return db ? await movedTo(db, familyId) : null;
  } catch {
    return null;
  }
}

/** Страницы, которые пишут (запись, оплата, допы, согласие) — их уводим на экран «Книга переезжает». */
export const WRITE_PAGE_RE = /^\/(record|checkout|extras|consent)\//;
