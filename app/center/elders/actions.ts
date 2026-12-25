"use server";
// Ц5 (docs/v3/CENTERS.md §12.2, угроза У9): список старейшин. Имя и телефон шифрует lib/centers/elders.ts, в журнал уходит только id.
import { redirect } from "next/navigation";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { addElder, moveElder } from "@/lib/centers/elders";
import { orgAudit } from "@/lib/centers/events";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { isGoodElderNote, type ElderPageNote } from "./notes";

const PAGE = "/center/elders";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function act(run: (e: OrgEntry) => Promise<ElderPageNote>): Promise<never> {
  let to = `${PAGE}?r=err`;
  try {
    to = `${PAGE}?r=${await run(await requireOrg("org_elders"))}`;
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] старейшины:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

/** #1957: отказ возвращаем форме — введённое остаётся на месте. Перечитываем страницу, только когда старейшина внесён. */
export async function addElderAction(_prev: ElderPageNote | null, fd: FormData): Promise<ElderPageNote | null> {
  let to = "/center";
  try {
    const e = await requireOrg("org_elders");
    const note = await addElder(
      e.org.id,
      { name: str(fd, "name"), phone: str(fd, "phone"), visitOn: str(fd, "day"), volunteerId: str(fd, "volunteer"), agreed: fd.has("agreed"), key: str(fd, "key") },
      e.actor.accountId ?? null,
      await orgAudit(e, "elder_added", { stored: true }),
    );
    if (!isGoodElderNote(note)) return note;
    to = `${PAGE}?r=${note}`;
  } catch (e) {
    if (!(e instanceof AuthzError)) {
      console.error("[centers] старейшины:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
      return "err";
    }
  }
  redirect(to);
}

export async function moveElderAction(fd: FormData): Promise<void> {
  await act(async (e) => moveElder(e.org.id, str(fd, "id"), str(fd, "day"), await orgAudit(e, "elder_changed", { stored: true })));
}

export async function removeElderAction(fd: FormData): Promise<void> {
  await act(async (e) => ((await requireCenterBooksStore().removeElder(e.org.id, str(fd, "id"), await orgAudit(e, "elder_removed", { stored: true }))) ? "removed" : "gone"));
}
