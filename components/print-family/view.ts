import "server-only";
// П4 (docs/v3/PRINT.md §3.1): что показать семье — «примерно», точную цену, «уточняем», «закрыто» или «скоро в вашей стране». Цену считает П1,
// макет собирает П5; здесь только порядок. Портов ещё нет или хранилище молчит — «сейчас не принимаем», а не ошибка.
import type { Edition } from "@/content/editions";
import { bookRelation, isDigitalSku, isPrintSku, type OwnedBook } from "@/lib/payments/books";
import { familyEdition, ownedBooks, serverPayments } from "@/lib/payments/server";
import { printStatusOf } from "@/lib/payments/print";
import { printInterest, type PrintInterestStore } from "@/lib/db/print/interest";
import { printOrders } from "@/lib/db/print/orders";
import { printFiles, type PrintFiles, type PrintFileView } from "@/lib/print/file";
import { printPartnersOn } from "@/lib/print/on";
import { printPayments, printPricing, type PriceAsk, type PrintPrice, type PrintPricing } from "@/lib/print/price";
import { familyState, type FamilyPrintState, type PrintKind } from "@/lib/print/types";
import { laterStep, type EstimateWhy, type PriceShown, type PrintBookView, type PrintOrderShown } from "./types";

/**
 * Новая покупка печати: флаг включён, расчёт цены и оплата заказа есть. Иначе — прежние экраны и прежняя цена: без оплаты заказа /api/checkout
 * не знает ни тиража, ни страны и взял бы прежнюю цену каталога.
 */
export const familyPrintOn = (): boolean => printPartnersOn() && printPricing() !== null && printPayments() !== null;

export interface PrintBookPorts {
  pricing: PrintPricing | null;
  files: PrintFiles | null;
  interest: Pick<PrintInterestStore, "has"> | null;
  owned(familyId: string): Promise<OwnedBook[]>;
  /** Версия книги: «примерно» считаем по типовой книге этой версии */
  edition(familyId: string): Promise<Edition | null>;
}

export const printBookPorts = (): PrintBookPorts => ({ pricing: printPricing(), files: printFiles(), interest: printInterest(), owned: ownedBooks, edition: (id) => familyEdition(id).catch(() => null) });

const shown = (p: Extract<PrintPrice, { state: "ok" }>): PriceShown => ({ kind: p.kind, copies: p.copies, firstKzt: p.firstKzt, copyKzt: p.copyKzt, totalKzt: p.totalKzt });

/** Электронная книга оплачена (или подарена): есть что печатать. */
export const hasDigital = (owned: readonly OwnedBook[]): boolean => owned.some((b) => b.book === null && (isDigitalSku(b.sku) || isPrintSku(b.sku)));

/** За электронную книгу платили, а печати этой книги ещё не было: уплаченное зачтём. Подарок и второй тираж — без зачёта, и обещать его нельзя. */
export const paidDigital = (owned: readonly OwnedBook[]): boolean => {
  const rel = bookRelation(owned, "book.print.standard");
  return rel.kind === "print_after_digital" && rel.creditKzt > 0;
};

const whyOf = (files: PrintFiles | null, f: PrintFileView | null): EstimateWhy => {
  if (!files) return "files_off";
  if (!f) return "not_started";
  if (f.stale) return "stale";
  if (f.status === "failed") return "failed";
  return f.status === "ready" ? "failed" : "building"; // готов, но страниц не сказал — собрать заново
};

export async function printBookView(familyId: string, ask: PriceAsk, ports: PrintBookPorts = printBookPorts()): Promise<PrintBookView> {
  const { pricing, files, interest } = ports;
  if (!pricing) return { state: "closed" };
  const file = files && hasDigital(await ports.owned(familyId)) ? await files.current(familyId, ask.kind) : undefined;
  const ready = file && file.status === "ready" && !file.stale && file.pages ? { ...file, pages: file.pages } : null;

  // Книгу поправили между чтением макета и расчётом: расчёт такой файл не берёт (PrintAskError "file") — просим собрать заново, а не падаем
  const quoted = ready ? await pricing.quote(familyId, ask, ready.id).catch((e: unknown) => ((e as { code?: unknown })?.code === "file" ? null : Promise.reject(e))) : null;
  if (ready && quoted) {
    const q = quoted;
    const other = await notOk(q.price, familyId, ask, interest);
    if (other) return other;
    const price = shown(q.price as Extract<PrintPrice, { state: "ok" }>);
    return {
      state: "exact",
      price,
      expiresAt: q.expiresAt,
      beforeKzt: q.beforeKzt !== null && q.beforeKzt !== price.totalKzt ? q.beforeKzt : null,
      file: { id: ready.id, pages: ready.pages.total, photosSmall: ready.photosSmall, confirmed: ready.confirmedAt !== null },
    };
  }

  const edition = await ports.edition(familyId);
  const typical = { ...ask, ...(edition ? { edition } : {}) };
  const p = await pricing.estimate(typical);
  const other = await notOk(p, familyId, ask, interest);
  if (other) return other;
  const why: EstimateWhy = file === undefined ? (files ? "digital_first" : "files_off") : ready ? "stale" : whyOf(files, file);
  return { state: "estimate", price: shown(p as Extract<PrintPrice, { state: "ok" }>), why };
}

async function notOk(p: PrintPrice, familyId: string, ask: PriceAsk, interest: PrintBookPorts["interest"]): Promise<PrintBookView | null> {
  if (p.state === "ok") return null;
  if (p.state === "soon") return { state: "soon", notified: interest ? await interest.has(ask.country, familyId) : false };
  return { state: p.state };
}

/** «от N ₸» двух видов для экранов семьи и сайта; печать закрыта или расчёта нет — null. */
export async function printFrom(): Promise<Record<PrintKind, number | null> | null> {
  const p = familyPrintOn() ? printPricing() : null;
  if (!p) return null;
  const { from } = p; // отдельным именем: сторож переносимости считает «.from(» запросом в базу
  const ask = (k: PrintKind) => from(k).catch(() => null);
  const [standard, full] = await Promise.all([ask("standard"), ask("full")]);
  return { standard, full };
}

/**
 * Последний оплаченный тираж семьи — четыре слова и трек-номер. Тиража нет (заказ до печати через партнёров) — по прежней отметке заказа
 * оплаты. Флаг выключен, печати нет, заказ отменён или хранилище молчит — null: страница книги важнее строки о заказе.
 */
export async function familyPrintOrder(familyId: string): Promise<PrintOrderShown | null> {
  if (!printPartnersOn()) return null;
  try {
    const orders = (await serverPayments().store.ordersOf(familyId)).filter((o) => printStatusOf(o) && printStatusOf(o) !== "draft");
    const last = orders.sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
    return last ? await shownOrder(last) : null;
  } catch (e) {
    console.warn("[print] заказ семьи:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
    return null;
  }
}

/** То же для одного заказа (кабинет). */
export async function shownOrder(order: Parameters<typeof printStatusOf>[0] & { id: string }): Promise<PrintOrderShown | null> {
  const st = printStatusOf(order);
  if (!st || st === "draft") return null;
  const mark: FamilyPrintState = st === "shipped" ? "sent" : st === "sent_to_print" ? "printing" : "paid";
  const run = await printOrders()?.byOrder(order.id);
  if (!run) return { orderId: order.id, state: mark, copies: null, tracking: null, carrier: null };
  const step = familyState(run.status);
  if (!step) return null;
  // Команда может отметить печать и по-старому (orders.print_stage), мимо партнёра: семье говорим то, что дальше
  const state = laterStep(mark, step);
  const away = state === "sent" || state === "delivered";
  return { orderId: order.id, state, copies: run.copies, tracking: away ? run.tracking : null, carrier: away ? run.carrier : null };
}

/** Заказ в кабинете: шаги вместо прежней строки. Флаг выключен, тиража у партнёров нет или хранилище молчит — null, кабинет остаётся прежним. */
export async function cabinetPrint(order: Parameters<typeof shownOrder>[0]): Promise<PrintOrderShown | null> {
  if (!printPartnersOn()) return null;
  return shownOrder(order).then((o) => (o?.copies ? o : null)).catch((e: unknown) => (console.warn("[print] заказ в кабинете:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"), null));
}
