"use server";
// Ц8 (docs/v3/CENTERS.md §12.5): ответ центру и закрытие обращения. Сначала строка в журнале команды — без текста, потом действие.
import { headers } from "next/headers";
import { requestOrigin } from "@/lib/auth/server";
import { logTeamAction } from "@/lib/centers/events";
import { answerTicket, type HelpNote } from "@/lib/centers/tickets";
import { requireCenterStore } from "@/lib/db/centers";
import { requireCareStore, UUID } from "@/lib/db/centers/care";
import { backWith } from "../../_lib/super";
import { centersAction } from "../_lib/gate";

const PAGE = "/admin/centers/help";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const say = (e: unknown) => console.error("[centers] админка, обращения:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
const BAD: Partial<Record<HelpNote, string>> = { need_text: "Напишите ответ.", long: "Слишком длинно: уложитесь в 2000 знаков.", gone: "Такого обращения нет." };

export async function answerAction(fd: FormData): Promise<void> {
  const { staff, actor } = await centersAction(PAGE, "orgs_help");
  const [id, ticketId] = [str(fd, "id"), str(fd, "ticket")];
  if (!UUID.test(id) || !UUID.test(ticketId)) backWith(PAGE, "err", "Такого обращения нет.");
  let r: HelpNote = "err";
  let mailed = false;
  try {
    const found = await requireCareStore().teamTicket(ticketId);
    if (!found) r = "gone";
    else {
      await logTeamAction(staff, found.ticket.org_id, "ticket_answered", { ref: `ticket:${ticketId}` });
      ({ r, mailed } = await answerTicket((org) => requireCenterStore().org(org), ticketId, { id, text: str(fd, "text") }, actor, { origin: requestOrigin(await headers()) ?? "" }));
    }
  } catch (e) {
    say(e);
  }
  if (r === "sent") backWith(PAGE, "ok", mailed ? "Ответ отправлен, письмо ушло." : "Ответ в кабинете центра, но письмо не ушло: сообщите центру сами.");
  backWith(r === "gone" ? PAGE : `${PAGE}/${ticketId}`, "err", BAD[r] ?? "Не получилось. Ответ не отправлен, попробуйте ещё раз.");
}

export async function closeAction(fd: FormData): Promise<void> {
  const { staff, actor } = await centersAction(PAGE, "orgs_help");
  const ticketId = str(fd, "ticket");
  let done = false;
  try {
    const found = UUID.test(ticketId) ? await requireCareStore().teamTicket(ticketId) : null;
    if (found) {
      await logTeamAction(staff, found.ticket.org_id, "ticket_closed", { ref: `ticket:${ticketId}` });
      done = await requireCareStore().teamClose(ticketId, actor);
    }
  } catch (e) {
    say(e);
  }
  backWith(PAGE, done ? "ok" : "err", done ? "Обращение закрыто." : "Не получилось закрыть обращение.");
}
