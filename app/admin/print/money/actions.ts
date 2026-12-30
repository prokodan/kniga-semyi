"use server";
// П7 (docs/v3/PRINT.md §7): «Оплачено» за месяц. Денег не переводим — это отметка: итог месяца замораживается, второе нажатие ничего не меняет.
import { ASK_FIRST, confirmed } from "@/app/admin/_lib/confirm";
import { backWith } from "@/app/admin/_lib/super";
import { NO_CHANGE, quiet, settleAction } from "@/lib/print/settle/gate";
import { isMonth } from "@/lib/print/settle/month";
import { monthName } from "@/lib/print/settle/show";

const PAGE = "/admin/print/money";

export async function markPaidAction(fd: FormData): Promise<void> {
  const { by, settle } = await settleAction(PAGE);
  if (!confirmed(fd)) backWith(PAGE, "err", ASK_FIRST);
  const month = String(fd.get("month") ?? "");
  const currency = String(fd.get("currency") ?? "");
  if (!isMonth(month)) backWith(PAGE, "err", NO_CHANGE);
  const r = await quiet("оплачено", () => settle.markPaid({ partnerId: String(fd.get("partner") ?? ""), month, currency, by }));
  if (r === null) backWith(PAGE, "err", NO_CHANGE);
  if (!r) backWith(PAGE, "err", "Отметить нельзя: месяц уже отмечен, ещё идёт или в нём есть доплата без ответа. Обновите страницу.");
  backWith(PAGE, "ok", `Отмечено: ${monthName(month, "ru")} оплачен. Типография видит это в своём кабинете.`);
}
