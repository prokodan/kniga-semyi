"use server";
// Ц7 (docs/v3/CENTERS.md §8.3, §12.5): «Оплачено» и правка баланса. Право orgs_paid — суперадмин со свежим кодом: старая сессия и запасной PIN
// не подходят. Сначала строка в журнале команды, потом действие; второе нажатие «Оплачено» ничего не добавляет.
import { headers } from "next/headers";
import { requestOrigin } from "@/lib/auth/server";
import { logTeamAction } from "@/lib/centers/events";
import { isOrgId } from "@/lib/centers/ids";
import { mailManagers } from "@/lib/centers/money-mail";
import { countRu } from "@/lib/centers/units-ru";
import { requireCenterStore } from "@/lib/db/centers";
import { requireMoneyStore, UUID } from "@/lib/db/centers/money";
import { BALANCE_UNITS } from "@/lib/types";
import { backWith } from "../../_lib/super";
import { centersAction } from "../_lib/gate";

const PAGE = "/admin/centers/invoices";
const FAIL = "Не получилось. Ничего не изменилось, попробуйте ещё раз.";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").replace(/\s+/g, " ").trim();
const say = (e: unknown) => console.error("[centers] админка, счета:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");

export async function paidAction(fd: FormData): Promise<void> {
  const { staff, actor } = await centersAction(PAGE, "orgs_paid");
  const id = str(fd, "id");
  let r: "ok" | "already" | "cancelled" | "gone" | "fail" = "fail";
  let number = 0;
  let mailed = 0;
  try {
    const store = requireMoneyStore();
    const inv = UUID.test(id) ? await store.teamInvoice(id) : null;
    if (!inv) r = "gone";
    else {
      number = inv.number;
      await logTeamAction(staff, inv.org_id, "invoice_paid", { ref: `invoice:${id}` });
      r = await store.payInvoice(id, staff.staffId, actor);
      const org = r === "ok" ? await requireCenterStore().org(inv.org_id) : null;
      if (org) mailed = await mailManagers(org, "invoice_paid", "/center/balance", { n: String(number) }, { origin: requestOrigin(await headers()) ?? "" });
    }
  } catch (e) {
    say(e);
  }
  if (r === "ok") backWith(PAGE, "ok", `Счёт № ${number} оплачен, всё из него уже на балансе центра. ${mailed ? "Письмо руководителю отправлено." : "Письмо не ушло: сообщите руководителю сами."}`);
  if (r === "already") backWith(PAGE, "ok", `Счёт № ${number} уже был отмечен. Второй раз ничего не добавилось.`);
  if (r === "cancelled") backWith(PAGE, "err", `Счёт № ${number} отменён: оплатить его нельзя.`);
  backWith(PAGE, "err", r === "gone" ? "Такого счёта нет." : FAIL);
}

export async function adjustAction(fd: FormData): Promise<void> {
  const { staff, actor } = await centersAction(PAGE, "orgs_paid");
  const orgId = str(fd, "org");
  const id = str(fd, "id");
  const unit = BALANCE_UNITS.find((u) => u === str(fd, "unit"));
  const kind = str(fd, "kind") === "grant" ? "grant" : "correct";
  const n = Number(str(fd, "n").replace("−", "-"));
  const reason = str(fd, "reason").slice(0, 200);
  if (!isOrgId(orgId) || !UUID.test(id) || !unit) backWith(PAGE, "err", "Выберите центр и что меняем.");
  if (!Number.isInteger(n) || n === 0 || Math.abs(n) > 500 || (kind === "grant" && n < 0)) backWith(PAGE, "err", "Количество — целое число до 500. Убавить можно только исправлением.");
  if (!reason) backWith(PAGE, "err", "Напишите причину: она останется в журнале.");
  let done = false;
  try {
    await logTeamAction(staff, orgId, "balance_adjusted", { ref: `move:${id}` });
    done = await requireMoneyStore().adjust(orgId, { id, kind, unit, n, reason }, actor);
  } catch (e) {
    say(e);
    backWith(PAGE, "err", FAIL);
  }
  if (!done) backWith(PAGE, "err", "Не изменили: у центра нет столько на балансе или книги для него бесплатны.");
  backWith(PAGE, "ok", `Готово: ${n > 0 ? "прибавили" : "убавили"} ${countRu(unit, Math.abs(n))}.`);
}
