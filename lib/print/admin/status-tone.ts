// П3 (#2163): цвет метки состояния заказа — на очереди и на карточке одинаковый.
import type { PrintOrderStatus } from "../types";

const TONE = {
  paid: "near",
  new: "near",
  accepted: "info",
  file_ok: "info",
  printing: "info",
  ready: "near",
  sent: "ok",
  delivered: "ok",
  file_problem: "over",
  declined: "over",
  defect: "over",
  cancelled: "off",
} as const satisfies Record<PrintOrderStatus, string>;
export const statusTone = (s: PrintOrderStatus) => TONE[s];
