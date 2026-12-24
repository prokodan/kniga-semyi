// К1 (docs/v3/CENTERS.md §3.9, #1819): книга, которая ещё у центра или в его закрытом хранении, живёт в регионе центра. Само правило — в
// lib/authz/can.ts; здесь ему дают то, чего у звонящих нет: владельца книги и строку центра из базы региона, где книга сейчас.
import { can, type Actor } from "@/lib/authz";
import { movedBook } from "@/lib/db/move/center";
import type { DbOrTx } from "@/lib/db/sql/core";

const MOVER: Actor = { kind: "system", job: "family.move" };

/** Нельзя везти: книга у центра. Центры выключены — таблицы центров не читаются. */
export async function centerKeeps(d: { centers?(): boolean }, db: DbOrTx, familyId: string): Promise<boolean> {
  if (!d.centers?.()) return false;
  const family = await movedBook(db, familyId);
  return family !== null && can(MOVER, { action: "move", family }) !== "ok";
}
