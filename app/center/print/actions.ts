"use server";
// Ц8 (docs/v3/CENTERS.md §8.6): заявка на печать и её отмена. Право org_money — только руководитель. Центр берётся из входа, а не из формы:
// чужая книга или чужая заявка просто не найдутся. Строку журнала центра хранилище пишет той же транзакцией.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { issuePrintAdd } from "@/lib/centers/invoices";
import { mailManagers } from "@/lib/centers/money-mail";
import { orderPrint } from "@/lib/centers/print";
import { closeCenterPrint } from "@/lib/centers/print-orders";
import { requireCareStore, UUID } from "@/lib/db/centers/care";
import { getT } from "@/lib/i18n/server";
import type { PrintNote } from "./notes";

const PAGE = "/center/print";
const BALANCE = "/center/balance";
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

/** А2 (§8.6): печать к уже записанной книге — счёт на разницу. Счёт ждёт оплаты на «Балансе», там же его можно отменить. */
export async function printAddAction(fd: FormData): Promise<void> {
  const [key, bookId] = [str(fd, "key"), str(fd, "book")];
  let issued = false;
  await act(
    async (e) => {
      if (!UUID.test(key) || !UUID.test(bookId)) return "gone";
      const { t } = await getT();
      const actor = await orgAudit(e, "invoice_created", { stored: true });
      const { r, invoice, made } = await issuePrintAdd(e.org, { bookId, seen: Number(str(fd, "seen")), key, by: e.actor.accountId ?? null, title: (n) => t("cd.p.add.line", { n }) }, actor);
      if (invoice && made) await mailManagers(e.org, "invoice_ready", BALANCE, { n: String(invoice.number) }, { origin: requestOrigin(await headers()) ?? "" });
      issued = r === "issued";
      return r === "closed" || r === "gone" ? r : "changed";
    },
    (r) => (issued ? `${BALANCE}?r=issued` : r === "changed" ? `${PAGE}/new?book=${bookId}&r=${r}` : `${PAGE}?r=${r}`),
  );
}

export async function cancelPrintAction(fd: FormData): Promise<void> {
  await act(
    async (e) => {
      const id = str(fd, "id");
      if (!UUID.test(id)) return "gone";
      const actor = await orgAudit(e, "print_cancelled", { stored: true });
      const r = await requireCareStore().cancelPrint(e.org.id, id, actor);
      if (r !== "ok") return r;
      await closeCenterPrint(id, "center"); // П6: и из общей очереди; единицы уже вернулись
      return "cancelled";
    },
    (r) => `${PAGE}?r=${r}`,
  );
}
