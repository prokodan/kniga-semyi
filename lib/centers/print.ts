import "server-only";
// Ц8 (docs/v3/CENTERS.md §8.6): заявка на печать книги центра. Единицы «Печатные книги» откладываются при заявке, тратятся, когда команда
// отметит «в печати», и возвращаются, если заявку отменили раньше. Кому и куда везти — шифртекст; когда заявка закончена, его стирают.
import { requireCenterStore, type CenterActor } from "@/lib/db/centers";
import { printable, requireCareStore, type CenterPrint } from "@/lib/db/centers/care";
import type { OrgBookRow, OrgRow } from "@/lib/types";
import { eraseOn } from "./erase";
import { loadBook } from "./list";
import { queueCenterPrint } from "./print-orders";
import { openText, sealText } from "./secret";

export const COPIES_MAX = 20;

export interface Delivery {
  name: string;
  phone: string;
  address: string;
}

export type PrintNote = "ordered" | "cancelled" | "empty" | "late" | "gone" | "closed" | "need_address" | "bad_copies" | "err";

/** Готовы все главы: тот же признак, что у статуса «Готова». */
export const allReady = (p: { ready: number; total: number }): boolean => p.total > 0 && p.ready >= p.total;

/** Книга, которую этот центр может напечатать сейчас: готова, ещё у центра, не демо и не удаляется. id — строка org_books. */
export async function printableBook(orgId: string, bookId: string): Promise<OrgBookRow | null> {
  const row = (await requireCenterStore().books(orgId)).find((b) => b.id === bookId);
  if (!row?.family_id || !printable(row)) return null;
  const [book, erased] = await Promise.all([loadBook(orgId, row.family_id), eraseOn(row.family_id).catch(() => null)]);
  return book && !book.demo && !book.hasOwner && !erased && allReady(book.progress) ? row : null;
}

const line = (raw: string, max: number) => raw.replace(/\s+/g, " ").trim().slice(0, max);

export async function orderPrint(org: Pick<OrgRow, "id">, i: { id: string; bookId: string; copies: string } & Delivery, by: string | null, actor: CenterActor): Promise<PrintNote> {
  const copies = Number(i.copies);
  if (!Number.isInteger(copies) || copies < 1 || copies > COPIES_MAX) return "bad_copies";
  const to: Delivery = { name: line(i.name, 120), phone: line(i.phone, 40), address: line(i.address, 400) };
  if (!to.name || !to.address) return "need_address";
  if (!(await printableBook(org.id, i.bookId))) return "gone";
  const deliveryEnc = sealText("org_prints", i.id, JSON.stringify(to));
  if (!deliveryEnc) return "err";
  const r = await requireCareStore().createPrint(org.id, { id: i.id, bookId: i.bookId, copies, deliveryEnc, by }, actor);
  if (r !== "ok") return r;
  await queueCenterPrint(i.id); // П6: сразу в общую очередь; флаг выключен — ничего
  return "ordered";
}

/** null — заявка закончена, адрес стёрт (или нет ключа). */
export function deliveryOf(p: Pick<CenterPrint, "id" | "delivery_enc">): Delivery | null {
  const plain = openText("org_prints", p.id, p.delivery_enc);
  if (!plain) return null;
  try {
    const d = JSON.parse(plain) as Partial<Delivery>;
    return { name: String(d.name ?? ""), phone: String(d.phone ?? ""), address: String(d.address ?? "") };
  } catch {
    return null;
  }
}
