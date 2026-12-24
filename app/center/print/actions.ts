"use server";
// Ц8 (docs/v3/CENTERS.md §8.6): заявка на печать и её отмена. Право org_money — только руководитель. Центр берётся из входа, а не из формы:
// чужая книга или чужая заявка просто не найдутся. Строку журнала центра хранилище пишет той же транзакцией.
import { redirect } from "next/navigation";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { orderPrint, type PrintNote } from "@/lib/centers/print";
import { requireCareStore, UUID } from "@/lib/db/centers/care";

const PAGE = "/center/print";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function act(run: (e: OrgEntry) => Promise<PrintNote>, back: (r: PrintNote) => string): Promise<never> {
  let r: PrintNote = "err";
  try {
    r = await run(await requireOrg("org_money"));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] печать:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(back(r));
}

export async function orderPrintAction(fd: FormData): Promise<void> {
  const [id, bookId] = [str(fd, "id"), str(fd, "book")];
  const known = UUID.test(id) && UUID.test(bookId);
  await act(
    async (e) => {
      if (!known) return "gone";
      const actor = await orgAudit(e, "print_ordered", { stored: true });
      return orderPrint(e.org, { id, bookId, copies: str(fd, "copies"), name: str(fd, "name"), phone: str(fd, "phone"), address: str(fd, "address") }, e.actor.accountId ?? null, actor);
    },
    (r) => (r === "ordered" || r === "gone" || r === "closed" || !known ? `${PAGE}?r=${r}` : `${PAGE}/new?book=${bookId}&r=${r}`),
  );
}

export async function cancelPrintAction(fd: FormData): Promise<void> {
  await act(
    async (e) => {
      const id = str(fd, "id");
      if (!UUID.test(id)) return "gone";
      const actor = await orgAudit(e, "print_cancelled", { stored: true });
      const r = await requireCareStore().cancelPrint(e.org.id, id, actor);
      return r === "ok" ? "cancelled" : r;
    },
    (r) => `${PAGE}?r=${r}`,
  );
}
