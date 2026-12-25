import "server-only";
// Ф3 (docs/v3/CENTERS.md §20): АКНЦ живёт по прежним правилам — вход и PIN как были, запись без баланса и лимита, книги без строки
// org_books, — пока Данил не переведёт его отдельным переключателем в /admin/show. Не переведён — для АКНЦ всё ровно так, как с
// выключенным флагом centers_v1, даже когда центры уже открыты всем. Решение по id центра, одно на весь код; сторож — aknc.test.ts.
import { readShow, showNow } from "@/lib/show/server";
import { AKNC } from "./ids";

/** Работает ли центр по новым правилам. on — флаг centers_v1 (или то, чем его заменил тест хранилища). */
export async function newRules(on: boolean, orgId: string): Promise<boolean> {
  return on && (orgId !== AKNC || (await showNow()).aknc);
}

/**
 * Каким условием искать книги центра: true — по строкам org_books, false — флаг выключен, «old» — АКНЦ не переведён. «old» — это прежний отбор
 * «книга киоска», но без книг, у которых есть строка другого центра: их тоже записывают на планшете, и АКНЦ они не принадлежат.
 */
export type CenterRules = boolean | "old";
export async function centerRules(on: boolean, orgId: string): Promise<CenterRules> {
  return on && ((await newRules(true, orgId)) || "old");
}

/** Переведён ли АКНЦ — для входа по PIN: сбой чтения здесь исключение, а не «ещё нет», иначе он вернул бы выключенный PIN. */
export async function akncMoved(): Promise<boolean> {
  return (await readShow()).record.aknc;
}
