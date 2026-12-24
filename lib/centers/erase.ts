import "server-only";
// Ц6 (docs/v3/CENTERS.md §8, §12.2, случай «рассказчик просит удалить»): руководитель удаляет книгу, которая ещё в центре. Путь удаления тот
// же, что у семьи, — lib/jobs/cabinet (отсрочка, отмена, журнал, потом lib/db/family-delete): второго способа стереть книгу нет.
// Книга у семьи, чужая, закрытая — «нет такой»: её удаляет только владелец.
import type { CenterActor } from "@/lib/db/centers";
import { requireCenterStore } from "@/lib/db/centers";
import { deletionScheduledAt } from "@/lib/db/cabinet";
import { requireDeskStore } from "@/lib/db/centers/desk";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { CabinetError, cancelDeletion, deleteOnFor, scheduleDeletion, type CabinetDeps } from "@/lib/jobs/cabinet/service";
import { isLive } from "./handover";

export type EraseNote = "erase_on" | "erase_off" | "erase_already" | "erase_none" | "erase_demo" | "erase_print" | "gone" | "err";

/** День, когда книга исчезнет; null — удаление не запланировано. */
export async function eraseOn(familyId: string): Promise<Date | null> {
  const at = await deletionScheduledAt(familyId);
  return at ? deleteOnFor(at) : null;
}

interface Erase {
  orgId: string;
  familyId: string;
  actor: CenterActor;
}

/** Книга этого центра и ещё в центре. */
const ours = async (orgId: string, familyId: string) => (await requireCenterStore().book(orgId, familyId))?.custody === "center";

const noteOf = (e: unknown): EraseNote => {
  if (!(e instanceof CabinetError)) throw e;
  return ({ not_found: "gone", demo: "erase_demo", already: "erase_already", not_scheduled: "erase_none", in_print: "erase_print" } as Partial<Record<CabinetError["code"], EraseNote>>)[e.code] ?? "err";
};

export async function eraseBook(d: CabinetDeps, i: Erase): Promise<EraseNote> {
  if (!(await ours(i.orgId, i.familyId))) return "gone";
  try {
    // центр — не семья: в журнале книги видно, что удаление начал сотрудник, а не владелец
    await scheduleDeletion(d, { familyId: i.familyId, actor: { kind: "system", id: `org:${i.orgId}` }, reason: "center_request" });
  } catch (e) {
    return noteOf(e);
  }
  await requireDeskStore().log(i.orgId, i.actor, "book_erase", `family:${i.familyId}`);
  // со стены показа книга уходит сразу; читать её руководителю можно, пока срок не вышел: вдруг просьбу поняли не так
  await requireCenterStore().setShow(i.orgId, i.familyId, { staff: null, screen: false, by: "center_off", actor: i.actor });
  const live = await requireHandoverStore().latest(i.orgId, i.familyId); // забрать книгу, которую стирают, нельзя
  if (live && isLive(live.row)) await requireHandoverStore().revoke(i.orgId, live.row.id, i.actor);
  return "erase_on";
}

export async function keepBook(d: CabinetDeps, i: Erase): Promise<EraseNote> {
  if (!(await ours(i.orgId, i.familyId))) return "gone";
  try {
    await cancelDeletion(d, { familyId: i.familyId, actor: { kind: "system", id: `org:${i.orgId}` }, reason: "center_request" });
  } catch (e) {
    return noteOf(e);
  }
  await requireDeskStore().log(i.orgId, i.actor, "book_kept", `family:${i.familyId}`);
  return "erase_off";
}
