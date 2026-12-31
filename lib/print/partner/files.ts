import "server-only";
// П2 (docs/v3/PRINT.md §5): выдача файла и адреса типографии. Порядок один: чей заказ → открыт ли шаг → есть ли что отдать → строка в
// print_access → отдаём. Строка не записалась — не отдаём. Чужой заказ, закрытый шаг и отсутствие файла снаружи не различаются.
import { deliveryOf } from "@/lib/centers/print";
import { requireCareStore } from "@/lib/db/centers/care";
import { printOrders } from "@/lib/db/print/orders";
import { printDesk } from "@/lib/db/print/partner";
import type { Delivery } from "@/lib/payments/delivery";
import { readDelivery } from "@/lib/payments/delivery-server";
import { printFiles, type PrintFilePart, type PrintFiles } from "../file";
import { PRINT_TERMS } from "../flow";
import { deliveryOpen, fileOpen, type PrintOrderRow, type PrintOrderStore } from "../orders";
import type { PrintDesk } from "./desk";

export interface HandoutDeps {
  orders: Pick<PrintOrderStore, "get"> | null;
  desk: Pick<PrintDesk, "logAccess"> | null;
  files: Pick<PrintFiles, "open"> | null;
  delivery(o: PrintOrderRow): Promise<Delivery | null>;
}

/** Адрес получателя: заказ семьи — print_deliveries, заявка центра — org_prints. Оба лежат шифртекстом. */
async function deliveryFor(o: PrintOrderRow): Promise<Delivery | null> {
  if (o.source === "family") return o.order_id && o.family_id ? readDelivery({ id: o.order_id, family_id: o.family_id }) : null;
  const p = o.org_print_id ? await requireCareStore().teamPrint(o.org_print_id) : null;
  return p ? deliveryOf(p) : null;
}

const real = (): HandoutDeps => ({ orders: printOrders(), desk: printDesk(), files: printFiles(), delivery: deliveryFor });

type Who = { partnerId: string; actor: string };

/** В имени файла — только номер заказа и часть. */
export const fileName = (number: number, part: PrintFilePart): string => `${number}-${part}.pdf`;

export async function handOutFile(id: string, part: PrintFilePart, who: Who, d: HandoutDeps = real(), now = new Date()): Promise<{ body: Uint8Array; name: string } | null> {
  const o = await d.orders?.get(id, who.partnerId);
  if (!o?.file_id || !d.desk || !fileOpen(o, now, PRINT_TERMS.fileKeepDays)) return null;
  const file = await d.files?.open(o.file_id, part);
  if (!file || !(await d.desk.logAccess({ orderId: o.id, partnerId: who.partnerId, actor: who.actor, what: part }))) return null;
  return { body: file.body, name: fileName(o.number, part) };
}

export async function handOutDelivery(id: string, who: Who, d: HandoutDeps = real()): Promise<Delivery | null> {
  const o = await d.orders?.get(id, who.partnerId);
  if (!o || !d.desk || !deliveryOpen(o.status)) return null;
  const to = await d.delivery(o);
  if (!to || !(await d.desk.logAccess({ orderId: o.id, partnerId: who.partnerId, actor: who.actor, what: "delivery" }))) return null;
  return { name: to.name, phone: to.phone, address: to.address };
}
