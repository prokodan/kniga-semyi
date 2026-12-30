"use server";
// П2 (docs/v3/PRINT.md §5–§6): действия типографии с заказами. Партнёр — из входа, не из формы: чужой заказ не найдётся. Переход записывает
// хранилище: ключ повтора и rev из формы, поэтому двойное нажатие и два сотрудника сразу дают один шаг.
import { notFound, redirect } from "next/navigation";
import { AuthzError, requirePartner, type PartnerEntry } from "@/lib/authz/server";
import type { PartnerAction } from "@/lib/authz/types";
import { printOrders } from "@/lib/db/print/orders";
import { PRINT_MOVES, type PrintMove } from "@/lib/print/flow";
import { messageText, printChat } from "@/lib/print/messages";
import type { PrintOrderStore } from "@/lib/print/orders";
import { isPartnerId } from "@/lib/print/partners";
import { handOutDelivery } from "@/lib/print/partner/files";
import type { OrderNote } from "./notes";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const rev = (v: string | undefined) => (/^\d{1,9}$/.test(v ?? "") ? Number(v) : undefined);
const MISSING = Symbol("нет такого заказа");

async function act(fd: FormData, action: PartnerAction, anchor: string, run: (e: PartnerEntry, orders: PrintOrderStore, id: string) => Promise<OrderNote | typeof MISSING>): Promise<never> {
  const id = str(fd, "id");
  let note: OrderNote | typeof MISSING = "err";
  if (!isPartnerId(id)) notFound();
  try {
    const e = await requirePartner(action);
    const orders = printOrders();
    if (orders) note = await run(e, orders, id);
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict === "no_actor" || e.verdict === "off") redirect("/print");
      note = "denied";
    } else console.error("[print] заказ:", e instanceof Error ? e.name : "ошибка");
  }
  if (note === MISSING) notFound();
  redirect(`/print/orders/${id}?r=${note}${anchor}`);
}

export async function moveAction(fd: FormData): Promise<void> {
  const move = PRINT_MOVES.find((m) => m === str(fd, "move"));
  if (!move) notFound();
  await act(fd, move === "accept" ? "print_accept" : "print_work", "", (e, orders, id) => step(e, orders, id, move, fd));
}

async function step(e: PartnerEntry, orders: PrintOrderStore, id: string, move: PrintMove, fd: FormData): Promise<OrderNote | typeof MISSING> {
  const partnerId = e.partner.id;
  if (move === "file_ok" || move === "start_print") {
    const o = await orders.get(id, partnerId);
    if (!o) return MISSING;
    if (!o.file_id) return "nofile"; // проверять и печатать нечего: файл ещё собирается
  }
  const r = await orders.move({
    id,
    move,
    side: "partner",
    partnerId,
    key: str(fd, "key").slice(0, 80) || `${move}:${str(fd, "rev")}`,
    rev: rev(str(fd, "rev")),
    actor: e.actor.accountId,
    reason: str(fd, "reason") || null,
    tracking: str(fd, "tracking") || null,
    carrier: str(fd, "carrier") || null,
  });
  if (r.ok) return "ok";
  switch (r.code) {
    case "not_found":
      return MISSING;
    case "not_allowed":
    case "need_partner":
      return "stale"; // кнопка была верной, когда страницу открыли: заказ с тех пор ушёл дальше
    default:
      return r.code;
  }
}

const BULK_MAX = 50;

/** «Принять выбранные»: заказ, который изменился, не принимаем и говорим, сколько таких. */
export async function acceptManyAction(fd: FormData): Promise<void> {
  const picks = [...new Set(fd.getAll("pick").map(String))].slice(0, BULK_MAX).map((p) => p.split(":"));
  let to = "/print?tab=new&r=none";
  if (picks.length) {
    let [done, rest] = [0, 0];
    try {
      const e = await requirePartner("print_accept");
      const orders = printOrders();
      const key = str(fd, "key").slice(0, 80);
      for (const [id, seen] of picks) {
        const r = orders && isPartnerId(id) ? await orders.move({ id, move: "accept", side: "partner", partnerId: e.partner.id, key: key || `accept:${seen}`, rev: rev(seen), actor: e.actor.accountId }).catch(() => null) : null;
        if (r?.ok) done++;
        else rest++;
      }
      to = `/print?tab=new&done=${done}&rest=${rest}`;
    } catch (e) {
      if (!(e instanceof AuthzError)) throw e;
      to = e.verdict === "forbidden" ? "/print?tab=new&r=denied" : "/print";
    }
  }
  redirect(to);
}

export async function sayAction(fd: FormData): Promise<void> {
  await act(fd, "print_chat", "#chat", async (e, _orders, orderId) => {
    const text = messageText(str(fd, "text"));
    if (!text) return "text";
    const chat = printChat();
    if (!chat) return "err";
    const sent = await chat.send({ orderId, partnerId: e.partner.id, side: "partner", author: e.actor.accountId ?? null, text, id: str(fd, "key") });
    return sent ? "said" : MISSING;
  });
}

export type AddressState = { ok: true; name: string; phone: string; address: string } | { ok: false } | null;

/** Адрес приходит только в ответ на нажатие: в странице его нет, а каждый показ — строка в журнале. */
export async function addressAction(_prev: AddressState, fd: FormData): Promise<AddressState> {
  try {
    const e = await requirePartner("print_delivery");
    const id = str(fd, "id");
    const to = isPartnerId(id) ? await handOutDelivery(id, { partnerId: e.partner.id, actor: e.actor.accountId ?? "" }) : null;
    return to ? { ok: true, name: to.name, phone: to.phone, address: to.address } : { ok: false };
  } catch (e) {
    if (!(e instanceof AuthzError)) console.error("[print] адрес:", e instanceof Error ? e.name : "ошибка");
    return { ok: false };
  }
}
