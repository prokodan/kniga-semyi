// К1 (docs/v3/CENTERS.md §3.9, #1819): книга, которая ещё у центра или в его закрытом хранении, живёт в регионе центра. Само правило — в
// lib/authz/can.ts; здесь ему дают то, чего у звонящих нет: владельца книги и строку центра из базы региона, где книга сейчас.
import { can, type Actor } from "@/lib/authz";
import { movedBook } from "@/lib/db/move/center";
import { awayCenterOf, centerPlace, shellBook } from "@/lib/db/move/center-rows";
import type { DbOrTx } from "@/lib/db/sql/core";

const MOVER: Actor = { kind: "system", job: "family.move" };

interface Centers {
  centers?(): boolean;
}

/** Нельзя везти: книга у центра. Центры выключены — таблицы центров не читаются. #1819: переезжает сам центр — его книги едут. */
export async function centerKeeps(d: Centers, db: DbOrTx, familyId: string): Promise<boolean> {
  if (!d.centers?.()) return false;
  const family = await movedBook(db, familyId);
  return family !== null && can(MOVER, { action: "move", family }) !== "ok" && (await awayCenterOf(db, familyId)) === null;
}

/** #1819: книга была у центра, а центр отсюда уезжает или уехал. */
export async function centerLeft(d: Centers, db: DbOrTx, familyId: string): Promise<boolean> {
  return Boolean(d.centers?.()) && (await awayCenterOf(db, familyId)) !== null;
}

/** #1819: книга переезжающего центра — есть ли в приёмнике заготовка этого центра. Книга не у центра — вопроса нет. */
export async function centerLeaves(d: Centers, src: DbOrTx, dst: DbOrTx, familyId: string): Promise<boolean> {
  const org = d.centers?.() ? await awayCenterOf(src, familyId) : null;
  return org === null || (await centerPlace(dst, org))?.away === true;
}

/** #1819: строка книги — в заготовку центра. false — заготовки нет (переезд центра отменили). */
export async function bringCenterBook(d: Centers, src: DbOrTx, dst: DbOrTx, familyId: string): Promise<boolean> {
  const org = d.centers?.() ? await awayCenterOf(src, familyId) : null;
  return org === null || shellBook(src, dst, org, familyId);
}
