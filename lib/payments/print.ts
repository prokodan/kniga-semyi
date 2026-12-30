// S3d (#1015, #1005; флаг payments_v2): статус печатной книги — черновик → оплачено → передано в типографию → отправлено.
// Чистый модуль (без базы и окружения): его читают сервис оплаты, кабинет книги и админка.
//   draft          — заказ печати создан, оплата ещё не прошла (orders.status created / pending)
//   paid           — оплачен, оператор ещё не передал в типографию (orders.status = paid, print_stage = null)
//   sent_to_print  — оператор отметил «передано в типографию» в /admin/families: возврат печати и удаление книги владельцем
//                    запрещены (Р13: печать — только до типографии; SPEC §1.5: нельзя удалить, пока книга в печати)
//   shipped        — отправлено семье: удалять снова можно, возврат печати — только по браку (оператор, причина defect)
import type { OrderStatus, PrintStage } from "./store";

export type PrintStatus = "draft" | "paid" | PrintStage;

export const PRINT_STATUS_RU: Readonly<Record<PrintStatus, string>> = {
  draft: "ждёт оплаты",
  paid: "оплачена, готовим к печати",
  sent_to_print: "передана в типографию",
  shipped: "отправлена вам",
};

/** Следующая отметка оператора и её подпись на кнопке. */
export const NEXT_PRINT_STAGE: Readonly<Partial<Record<PrintStatus, { to: PrintStage; label: string }>>> = {
  paid: { to: "sent_to_print", label: "Передано в типографию" },
  sent_to_print: { to: "shipped", label: "Отправлено семье" },
};

export const isPrintLine = (l: { sku?: string | null }): boolean => typeof l.sku === "string" && l.sku.startsWith("book.print.");

/** Статус печати заказа; null — в заказе нет печати или он закрыт без оплаты / возвращён. */
export function printStatusOf(o: { status: OrderStatus | string; items: readonly { sku?: string | null }[]; print_stage?: PrintStage | string | null }): PrintStatus | null {
  if (!o.items.some(isPrintLine)) return null;
  if (o.status === "created" || o.status === "pending") return "draft";
  if (o.status !== "paid" && o.status !== "partially_refunded") return null; // Т12 (#1126): частично возвращённая печать — всё ещё оплачена
  return o.print_stage === "sent_to_print" || o.print_stage === "shipped" ? o.print_stage : "paid";
}

/** Книга сейчас в типографии: возврат печати и удаление книги владельцем — нельзя. */
export const inPrint = (o: Parameters<typeof printStatusOf>[0]): boolean => printStatusOf(o) === "sent_to_print";

/** #2052: оператору — по заказу только возврат (семью удалили или оплатили дважды). */
export const REFUND_ONLY_RU = "По этому заказу книгу не печатаем: семья удалена или заказ оплачен дважды. Верните деньги в «Заявках из кабинета».";

/** Тёплый текст для семьи: книгу нельзя удалить, пока она в типографии. */
export const IN_PRINT_DELETE_RU =
  "Ваша книга сейчас в типографии — пока её печатают, удалить её нельзя. Как только мы отправим книгу вам, удаление снова станет доступно здесь же. Если нужно срочно — напишите нам, разберёмся вместе.";

/** Тёплый текст для семьи: печать уже в типографии — вернуть деньги за неё нельзя (кроме брака). */
export const IN_PRINT_REFUND_RU =
  "Эта книга уже в типографии, поэтому вернуть деньги за печать нельзя. Если книга придёт с браком — напишите нам: перепечатаем или вернём деньги.";
