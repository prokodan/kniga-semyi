"use server";
// Ц2 (docs/v3/CENTERS.md §5.7, §6): открыть кабинет центра в админском режиме и выключить общий PIN — право orgs_manage. А2 (§18): перевести
// АКНЦ на баланс — право orgs_paid, суперадмин со свежим кодом. Везде сначала журнал, потом действие.
import { redirect } from "next/navigation";
import { AKNC, isOrgId } from "@/lib/centers/ids";
import { logTeamAction } from "@/lib/centers/events";
import { CENTER } from "@/lib/centers/settings";
import { enterSupport } from "@/lib/centers/support-mode";
import { requireDeskStore, type PinChange } from "@/lib/db/centers/desk";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { isReasonCode, TICKET_RE } from "@/lib/privacy/config";
import { backWith } from "../../_lib/super";
import { centersAction } from "../_lib/gate";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const pathOf = (fd: FormData): { id: string; path: string } => {
  const id = str(fd, "id");
  if (!isOrgId(id)) redirect("/admin/centers");
  return { id, path: `/admin/centers/${id}` };
};
const say = (e: unknown) => console.error("[centers] админка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");

export async function openCabinetAction(fd: FormData): Promise<void> {
  const { id, path } = pathOf(fd);
  await centersAction(path, "orgs_manage");
  const reason = str(fd, "reason");
  const ticket = str(fd, "ticket");
  if (!isReasonCode(reason)) backWith(path, "err", "Выберите причину.");
  if (ticket && !TICKET_RE.test(ticket)) backWith(path, "err", "Номер обращения — латиница, цифры и # / . _ -, без имён и телефонов.");
  const ok = await enterSupport(id, reason, ticket || null).then(
    () => true,
    (e: unknown) => (say(e), false),
  );
  if (!ok) backWith(path, "err", "Кабинет не открыт: вход не записался в журнал. Попробуйте ещё раз.");
  redirect("/center");
}

export async function setPinAction(fd: FormData): Promise<void> {
  const { id, path } = pathOf(fd);
  const { staff, actor } = await centersAction(path, "orgs_manage");
  const on = str(fd, "on") === "1";
  let r: PinChange | "fail" = "fail";
  try {
    await logTeamAction(staff, id, on ? "pin_on" : "pin_off");
    r = await requireDeskStore().setPinLogin(id, on, actor);
  } catch (e) {
    say(e);
  }
  if (r === "ok") backWith(path, "ok", on ? "Общий PIN включён." : "Общий PIN выключен. Вход — почтой и подключённым планшетом.");
  if (r === "not_ready") backWith(path, "err", "Сначала нужны хотя бы один руководитель и один подключённый планшет.");
  backWith(path, "err", "Не получилось. Ничего не изменилось, попробуйте ещё раз.");
}

export async function startBalanceAction(fd: FormData): Promise<void> {
  const { id, path } = pathOf(fd);
  const { staff, actor } = await centersAction(path, "orgs_paid");
  if (id !== AKNC) backWith(path, "err", "Эта кнопка только для АКНЦ: остальные центры на балансе с первого дня.");
  let r: "ok" | "already" | "gone" | "fail" = "fail";
  try {
    await logTeamAction(staff, id, "balance_started");
    r = await requireMoneyStore().startBalance(id, { n: CENTER.startBooks, reason: "Переход на баланс: первые книги" }, actor);
  } catch (e) {
    say(e);
  }
  if (r === "ok") backWith(path, "ok", `АКНЦ на балансе, на нём ${CENTER.startBooks} книг. Сказка и язык открыты. Письмо не отправляли: расскажите руководителю сами.`);
  if (r === "already") backWith(path, "ok", "АКНЦ уже на балансе. Второй раз книги не прибавились.");
  backWith(path, "err", r === "gone" ? "Центр не работает: перевести его нельзя." : "Не получилось. Ничего не изменилось, попробуйте ещё раз.");
}
