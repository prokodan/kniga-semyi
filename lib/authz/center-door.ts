import "server-only";
// Ц2 (docs/v3/CENTERS.md §5.6, флаг centers_v1): дверь к книге, которая ещё у центра. Ссылка /f/<токен> сама её не открывает — открывает
// тот, кто пришёл в этом запросе:
//   • сотрудник этого центра (вход почтой), пока рассказчик разрешил показ сотрудникам;
//   • планшет этого центра с открытым днём, который сейчас записывает именно эту книгу;
//   • общий PIN киоска — только АКНЦ и пока он не выключен.
// Админский режим и общий PIN кабинета дверь не открывают. Закрытое хранение не открывается никому. Сбой — закрыто.
import { centerOf } from "@/lib/centers/books";
import { centerStore } from "@/lib/db/centers";
import { can } from "./can";
import { actorFor } from "./server";
import type { Actor, FamilyRef } from "./types";

export interface DoorVisit {
  actors: Actor[];
  family: FamilyRef;
}

/** Кому из пришедших открыта книга familyId центра orgId. Пусто — никому. */
export async function doorVisit(orgId: string, familyId: string): Promise<DoorVisit> {
  const row = (await centerStore()?.rowsOf([familyId]))?.get(familyId);
  const center = row ? centerOf({}, row) : null;
  const family: FamilyRef = { id: familyId, center };
  if (!center || center.orgId !== orgId || center.custody !== "center") return { actors: [], family };
  const [cabinet, tablet] = await Promise.all([actorFor("center"), actorFor("kiosk")]);
  const came = [cabinet?.kind === "center" && cabinet.via === "account" ? cabinet : null, tablet];
  return { actors: came.filter((a): a is Actor => a !== null && can(a, { action: "read", family }) === "ok"), family };
}

export async function centerDoor(orgId: string, familyId: string): Promise<boolean> {
  return (await doorVisit(orgId, familyId)).actors.length > 0;
}
