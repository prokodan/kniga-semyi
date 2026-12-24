"use server";
// Ц8 (docs/v3/CENTERS.md §12.2): «Написать нам», дописать, закрыть. Право org_help; тема «Оплата» — только руководителю. Центр берётся из
// входа, поэтому чужое обращение не найдётся. Текст сразу шифруется: ни в журнал, ни в бот, ни в письмо он не попадает.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { openTicket, replyTicket, type HelpNote } from "@/lib/centers/tickets";
import { requireCareStore, UUID } from "@/lib/db/centers/care";

const PAGE = "/center/help";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const manager = (e: OrgEntry) => e.actor.role === "org_manager";

async function act(run: (e: OrgEntry) => Promise<HelpNote>, back: (r: HelpNote) => string): Promise<never> {
  let r: HelpNote = "err";
  try {
    r = await run(await requireOrg("org_help"));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] помощь:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(`${back(r)}?r=${r}`);
}

export async function sendTicketAction(fd: FormData): Promise<void> {
  const id = str(fd, "id");
  await act(
    async (e) => {
      if (!UUID.test(id)) return "err";
      const actor = await orgAudit(e, "ticket_created", { stored: true });
      return openTicket(
        e.org,
        { id, topic: str(fd, "topic"), book: str(fd, "book"), text: str(fd, "text") },
        { actor, accountId: e.actor.accountId ?? null, manager: manager(e) },
        { origin: requestOrigin(await headers()) ?? "" },
      );
    },
    (r) => (r === "sent" ? `${PAGE}/${id}` : PAGE),
  );
}

export async function replyTicketAction(fd: FormData): Promise<void> {
  const [id, ticket] = [str(fd, "id"), str(fd, "ticket")];
  await act(
    async (e) => {
      if (!UUID.test(id) || !UUID.test(ticket)) return "gone";
      const actor = await orgAudit(e, "ticket_replied", { stored: true });
      return replyTicket(e.org.id, ticket, { id, text: str(fd, "text") }, { actor, accountId: e.actor.accountId ?? null, manager: manager(e) });
    },
    (r) => (r === "gone" ? PAGE : `${PAGE}/${ticket}`),
  );
}

export async function closeTicketAction(fd: FormData): Promise<void> {
  const ticket = str(fd, "ticket");
  await act(
    async (e) => {
      if (!UUID.test(ticket)) return "gone";
      const actor = await orgAudit(e, "ticket_closed", { stored: true });
      return (await requireCareStore().close(e.org.id, ticket, manager(e), actor)) ? "closed" : "gone";
    },
    (r) => (r === "gone" ? PAGE : `${PAGE}/${ticket}`),
  );
}
