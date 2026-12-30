"use server";
// Ц7 (docs/v3/CENTERS.md §8.2–§8.3): счёт, отмена счёта, «Освободить книгу». Право org_money — только руководитель. Центр берётся из входа,
// а не из формы: чужой счёт или чужая книга просто не найдутся. Строку журнала центра хранилище пишет той же транзакцией.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { issueInvoice } from "@/lib/centers/invoices";
import { mailManagers } from "@/lib/centers/money-mail";
import { ITEMS, type Order } from "@/lib/centers/prices";
import { CENTER } from "@/lib/centers/settings";
import { daysAgo, requireMoneyStore, UUID } from "@/lib/db/centers/money";
import { getT } from "@/lib/i18n/server";
import type { BalanceNote } from "./notes";

const PAGE = "/center/balance";
const BUY = "/center/balance/buy";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function act(run: (e: OrgEntry) => Promise<BalanceNote>, back: (r: BalanceNote) => string = () => PAGE): Promise<never> {
  let r: BalanceNote = "err";
  try {
    r = await run(await requireOrg("org_money"));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] баланс:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(`${back(r)}?r=${r}`);
}

/** Поле количества: пусто — ноль, не целое — такой заказ не соберётся. */
const qty = (fd: FormData, k: string) => (str(fd, k) === "" ? 0 : Number(str(fd, k)));

export async function invoiceAction(fd: FormData): Promise<void> {
  await act(
    async (e) => {
      const { t } = await getT();
      const order: Order = Object.fromEntries(ITEMS.map((k) => [k, qty(fd, `q_${k}`)]));
      const key = str(fd, "key");
      if (!UUID.test(key)) return "err";
      const seen = str(fd, "seen");
      const actor = await orgAudit(e, "invoice_created", { stored: true });
      const { r, invoice, made } = await issueInvoice(e.org, { order, seen: Number(seen) > 0 ? Number(seen) : null, key, by: e.actor.accountId ?? null, title: (k) => t(`cm.item.${k}`) }, actor);
      if (invoice && made) await mailManagers(e.org, "invoice_ready", PAGE, { n: String(invoice.number) }, { origin: requestOrigin(await headers()) ?? "" });
      return r;
    },
    (r) => (r === "issued" || r === "free" || r === "closed" ? PAGE : BUY),
  );
}

export async function cancelInvoiceAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    const id = str(fd, "id");
    const actor = await orgAudit(e, "invoice_cancelled", { stored: true });
    return UUID.test(id) && (await requireMoneyStore().cancelInvoice(e.org.id, id, actor)) ? "cancelled" : "gone";
  });
}

export async function freeBookAction(fd: FormData): Promise<void> {
  await act(async (e) => {
    const id = str(fd, "id");
    const actor = await orgAudit(e, "book_released", { stored: true });
    return UUID.test(id) && (await requireMoneyStore().releaseBook(e.org.id, id, daysAgo(CENTER.releaseKioskDays), actor)) ? "freed" : "gone";
  });
}
