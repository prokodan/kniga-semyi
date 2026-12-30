"use server";
// П7 (docs/v3/PRINT.md §7): наш ответ типографии на просьбу о доплате. Письмо с ответом ставит задание print.watch; цена семьи не меняется.
import { ASK_FIRST, confirmed } from "@/app/admin/_lib/confirm";
import { backWith } from "@/app/admin/_lib/super";
import { NO_CHANGE, quiet, settleAction } from "@/lib/print/settle/gate";

const PAGE = "/admin/print/surcharges";
/** Ответить можно и из карточки заказа: возвращаемся туда же */
const backTo = (fd: FormData): string => {
  const v = String(fd.get("back") ?? "");
  return /^\/admin\/print\/orders\/[0-9a-f-]{36}$/i.test(v) ? v : PAGE;
};

export async function decideSurchargeAction(fd: FormData): Promise<void> {
  const page = backTo(fd);
  const { by, settle } = await settleAction(page);
  if (!confirmed(fd)) backWith(page, "err", ASK_FIRST);
  const accept = fd.get("accept") === "1";
  const r = await quiet("ответ на доплату", () => settle.decide({ id: String(fd.get("id") ?? ""), accept, by }));
  if (r === null) backWith(page, "err", NO_CHANGE);
  if (r === "not_allowed") backWith(page, "err", "Ответить уже нельзя: просьбу решили или сняли, заказ отдали другой типографии либо месяц отмечен оплаченным. Ничего не изменилось.");
  backWith(page, "ok", accept ? "Доплата согласована и войдёт в расчёт месяца. Типография получит письмо." : "Доплата отклонена. Типография получит письмо.");
}
