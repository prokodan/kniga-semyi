"use server";
// П3 (#2163): партнёры — завести, страны и приоритет, пауза, требования к файлу, приглашение, просмотр кабинета. Право — print_partners
// (только суперадмин). Каждая правка пишет журнал print_log в той же транзакции (lib/db/print/admin).
import { redirect } from "next/navigation";
import { ASK_FIRST, confirmed } from "@/app/admin/_lib/confirm";
import { backWith } from "@/app/admin/_lib/super";
import { countryOf, currencyOf, num, parsed, partnerName, partnerSpec, text } from "@/lib/print/admin/forms";
import { NO_STORE, printAction, quiet } from "@/lib/print/admin/gate";
import { enterPrintView, leavePrintView } from "@/lib/print/admin/view-cabinet";
import { country, KIND, PARTNER_STATUS } from "@/lib/print/admin/words";
import type { StatusResult } from "@/lib/print/admin/store";
import { isPartnerId } from "@/lib/print/partners";
import { printInvites } from "@/lib/print/partner/invites";
import { isPrintKind, PARTNER_STATUSES, type PartnerStatus } from "@/lib/print/types";

const LIST = "/admin/print/partners";

async function onPartner(fd: FormData) {
  const id = text(fd, "partner");
  if (!isPartnerId(id)) redirect(LIST);
  const path = `${LIST}/${id}`;
  return { id, path, ...(await printAction(path, "print_partners")) };
}

export async function createPartnerAction(fd: FormData): Promise<void> {
  const { by, store } = await printAction(LIST, "print_partners");
  const id = text(fd, "id");
  const v = parsed(() => ({ name: partnerName(fd), currency: currencyOf(text(fd, "currency")) }));
  if (!v.ok) backWith(LIST, "err", v.error, "new");
  if (!isPartnerId(id)) backWith(LIST, "err", "Обновите страницу и нажмите ещё раз.", "new");
  const made = await quiet("новый партнёр", () => store.create({ id, ...v.value, by }));
  if (!made) backWith(LIST, "err", NO_STORE, "new");
  backWith(`${LIST}/${made.id}`, "ok", "Партнёр заведён как черновик. Дальше — страны, руководитель и тариф.");
}

export async function savePartnerAction(fd: FormData): Promise<void> {
  const { id, path, by, store } = await onPartner(fd);
  const v = parsed(() => {
    const fileNote = text(fd, "fileNote");
    return { name: partnerName(fd), currency: currencyOf(text(fd, "currency")), spec: partnerSpec(fd), fileNote: fileNote ? fileNote.slice(0, 1000) : null };
  });
  if (!v.ok) backWith(path, "err", v.error, "file");
  const ok = await quiet("карточка партнёра", () => store.save(id, v.value, by));
  backWith(path, ok ? "ok" : "err", ok ? "Сохранили. Новые файлы соберём по этим требованиям, уже собранные не меняются." : NO_STORE, "file");
}

const STATUS_NO: Readonly<Record<Exclude<StatusResult, "ok">, string>> = {
  not_found: "Такого партнёра нет.",
  same: "Состояние уже такое. Обновите страницу.",
  not_allowed: "Из этого состояния так нельзя. Обновите страницу.",
  open_orders: "У партнёра есть незаконченные заказы. Сначала дождитесь их или передайте другому, потом закрывайте.",
};

export async function statusAction(fd: FormData): Promise<void> {
  const { id, path, by, store } = await onPartner(fd);
  const to = text(fd, "to") as PartnerStatus;
  if (!PARTNER_STATUSES.includes(to)) backWith(path, "err", "Выберите состояние.", "state");
  if (to !== "active" && !confirmed(fd)) backWith(path, "err", ASK_FIRST, "state");
  const reason = text(fd, "reason");
  if (to === "paused" && !reason) backWith(path, "err", "Напишите причину паузы: её увидит партнёр.", "state");
  const r = await quiet("состояние партнёра", () => store.setStatus(id, to, reason || null, by));
  if (r === "ok") backWith(path, "ok", `Состояние: ${PARTNER_STATUS[to]}.`, "state");
  backWith(path, "err", r ? STATUS_NO[r] : NO_STORE, "state");
}

export async function countryAction(fd: FormData): Promise<void> {
  const { id, path, by, store } = await onPartner(fd);
  const kind = text(fd, "kind");
  const v = parsed(() => ({
    country: countryOf(text(fd, "country")),
    priority: num(fd, "priority", "Приоритет", { min: 1, max: 1000 }),
    active: text(fd, "active") !== "no",
  }));
  if (!v.ok) backWith(path, "err", v.error, "countries");
  if (!isPrintKind(kind)) backWith(path, "err", "Выберите вид книги.", "countries");
  const ok = await quiet("страна партнёра", () => store.setCountry(id, { ...v.value, kind }, by));
  const what = `${country(v.value.country)}, «${KIND[kind]}»`;
  backWith(path, ok ? "ok" : "err", ok ? (v.value.active ? `${what}: печатает, приоритет ${v.value.priority}.` : `${what}: больше не печатает.`) : NO_STORE, "countries");
}

const INVITE_NO = {
  bad_email: "Проверьте почту: письмо на такой адрес не уйдёт.",
  already: "Этот человек уже работает в кабинете.",
  mail_off: "Почта сейчас не отправляется. Приглашение не ушло, попробуйте позже.",
} as const;

export async function inviteAction(fd: FormData): Promise<void> {
  const { id, path, by, store } = await onPartner(fd);
  const invites = printInvites();
  if (!invites) backWith(path, "err", "Приглашения ещё не работают. Письмо не ушло.", "cabinet");
  const email = text(fd, "email");
  if (!email) backWith(path, "err", "Напишите почту руководителя.", "cabinet");
  const r = await quiet("приглашение", () => invites.invite({ partnerId: id, email, role: "manager", by }));
  if (!r) backWith(path, "err", "Письмо не ушло. Попробуйте ещё раз.", "cabinet");
  if (!r.ok) backWith(path, "err", INVITE_NO[r.code], "cabinet");
  await quiet("журнал приглашения", () => store.log({ partnerId: id, actor: by, action: "partner_invited", ref: "manager" }));
  backWith(path, "ok", "Письмо со ссылкой ушло. Она действует 7 дней; новое письмо на ту же почту отменит прежнюю.", "cabinet");
}

export async function openCabinetAction(fd: FormData): Promise<void> {
  const { id, path } = await onPartner(fd);
  const ok = await quiet("просмотр кабинета", () => enterPrintView(id));
  if (!ok) backWith(path, "err", "Кабинет не открыт: вход не записался в журнал. Попробуйте ещё раз.", "cabinet");
  redirect("/print");
}

export async function leaveCabinetAction(): Promise<void> {
  await printAction(LIST, "print_partners");
  const id = await leavePrintView();
  backWith(id ? `${LIST}/${id}` : LIST, "ok", "Вы вышли из кабинета партнёра.");
}
