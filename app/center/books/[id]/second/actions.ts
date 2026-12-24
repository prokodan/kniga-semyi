"use server";
// Ц9 (docs/v3/CENTERS.md §10.2): внести человека из древа в список на запись. Центр — из входа; право то же, что у «Старейшин» (телефон и имя).
import { redirect } from "next/navigation";
import { AuthzError, requireOrg } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { bookLeft, startSecondBook } from "@/lib/centers/second";
import { isFormNote, type SecondNote } from "./notes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function startSecondAction(fd: FormData): Promise<void> {
  const [familyId, person] = [str(fd, "book"), str(fd, "person")];
  if (!UUID.test(familyId)) redirect("/center/books");
  let to: string | null = null;
  let note: SecondNote = "err";
  try {
    const e = await requireOrg("org_elders");
    if ((await bookLeft(e.org)) === 0) note = "empty";
    else if (UUID.test(person)) {
      const actor = await orgAudit(e, "elder_added", { stored: true });
      note = await startSecondBook(e.org.id, { familyId, person, name: str(fd, "name"), phone: str(fd, "phone"), visitOn: str(fd, "day"), agreed: fd.has("agreed") }, e.actor.accountId ?? null, actor);
    }
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] вторая книга:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to ?? `/center/books/${familyId}/second?r=${note}${isFormNote(note) ? `&person=${person}` : ""}`);
}
