// П2: чем закончилось действие с заказом — ?r= в адресе карточки.
import type { Key } from "@/lib/i18n/dict/ru";

export const ORDER_NOTES = {
  ok: "pp.r.ok",
  said: "pp.r.said",
  stale: "pp.r.stale",
  need_reason: "pp.r.need_reason",
  need_tracking: "pp.r.need_tracking",
  nofile: "pp.r.nofile",
  order_closed: "pp.r.order_closed",
  denied: "pp.r.denied",
  text: "pp.r.text",
  err: "pp.r.err",
} as const satisfies Record<string, Key>;
export type OrderNote = keyof typeof ORDER_NOTES;
export const isOrderNote = (r: string | undefined): r is OrderNote => r !== undefined && Object.hasOwn(ORDER_NOTES, r);
export const isGoodNote = (r: OrderNote): boolean => r === "ok" || r === "said";
