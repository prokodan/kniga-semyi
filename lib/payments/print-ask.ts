import "server-only";
// П1 (флаг print_partners_v1, docs/v3/PRINT.md §1, §3): печать в корзине → цена тиража из расчёта печати. Клиент называет только страну, зону,
// тираж и файл; страницы, цену и сколько можно уступить считает сервер. Зовёт сервис оплаты (deps.print) — и для экрана, и для заказа, и перед
// самой оплатой, поэтому «показали» и «списали» считает одно и то же место.
import { sendAccessAlert } from "@/lib/privacy/server";
import { printFiles } from "@/lib/print/file";
import { printDesk } from "@/lib/print/price";
import { profitOf, type Cost } from "@/lib/print/price/formula";
import { PrintAskError, type PayPricing } from "@/lib/print/price/pricing";
import type { PriceRuleVersion } from "@/lib/print/price/settings";
import type { PriceStore } from "@/lib/print/price/store";
import { HOME_COUNTRY, kindOfSku, MAIN_ZONE, type PrintKind } from "@/lib/print/types";
import type { PrintFiles } from "@/lib/print/file";
import type { PrintOffer } from "./pricing";
import { PaymentError } from "./service";

/**
 * Требовать подтверждённый макет у каждой платной печати. false — пока старый экран оплаты продаёт печать без макета: цену берём по типовой
 * книге, заказ ждёт файла в нашей очереди. Экран семьи (П4) макет присылает всегда.
 */
export const PRINT_FILE_REQUIRED = false;

export interface PrintAskDeps {
  desk: { pricing: Pick<PayPricing, "quote" | "quoteTypical">; store: Pick<PriceStore, "quote"> } | null;
  files: Pick<PrintFiles, "byId" | "current"> | null;
}

export interface PrintCartAsk {
  familyId: string;
  sku: string;
  meta?: Readonly<Record<string, string>>;
  /** Код «100 % на печать» с галочкой кампании: подарок отдаём и без макета */
  gift: boolean;
}
export interface PrintCartAnswer {
  /** Что запомнит строка заказа: страна, зона, тираж, файл и номер расчёта. Без цен */
  meta: Record<string, string>;
  offer: PrintOffer;
}

/** Наибольшая скидка с тиража, при которой первый экземпляр ещё приносит минимальную прибыль. Скидка ложится на экземпляры поровну от цены. */
export function maxDiscount(o: { firstKzt: number; totalKzt: number; costFirst: Cost; rule: Parameters<typeof profitOf>[2] & { minProfitKzt: number } }): number {
  const fits = (d: number) => profitOf(o.firstKzt - Math.ceil((d * o.firstKzt) / o.totalKzt), o.costFirst, o.rule) >= o.rule.minProfitKzt;
  let lo = 0;
  let hi = o.totalKzt;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (fits(mid)) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

const confirmed = (f: Awaited<ReturnType<PrintFiles["byId"]>>, kind: PrintKind) => (f && f.kind === kind && f.status === "ready" && f.confirmedAt !== null && !f.stale ? f.id : null);
const noFile = () => PaymentError.of("print_file", "api.pay.notSellable");

export async function printCart(i: PrintCartAsk, d: PrintAskDeps = { desk: printDesk(), files: printFiles() }): Promise<PrintCartAnswer> {
  const kind = kindOfSku(i.sku);
  if (!kind) throw PaymentError.of("not_sellable", "api.pay.notSellable");
  if (!d.desk) throw PaymentError.of("print_closed", "pf.closed");
  const m = i.meta ?? {};
  const ask = { country: m.country ?? HOME_COUNTRY, zone: m.zone ?? MAIN_ZONE, kind, copies: Number(m.copies ?? 1) };
  // Назвали файл — только он. Не назвали (подарок, старый экран) — печатаем тот макет, что семья уже подтвердила.
  const fileId = confirmed(await (m.file ? d.files?.byId(m.file) : d.files?.current(i.familyId, kind)) ?? null, kind);
  if (!fileId && (m.file || (PRINT_FILE_REQUIRED && !i.gift))) throw noFile();

  const q = await (fileId ? d.desk.pricing.quote(i.familyId, ask, fileId) : d.desk.pricing.quoteTypical(i.familyId, ask)).catch((e: unknown) => {
    if (!(e instanceof PrintAskError)) throw e;
    throw e.code === "file" ? noFile() : PaymentError.of("not_sellable", "api.pay.notSellable");
  });
  if (q.price.state === "closed") throw PaymentError.of("print_closed", "pf.closed");
  if (q.price.state === "soon") throw PaymentError.of("print_soon", "pf.country.soon");
  if (q.price.state === "review") throw PaymentError.of("print_review", "pf.review");

  const row = await d.desk.store.quote(q.id, i.familyId);
  const cost = row?.snapshot.cost as { first: Cost } | null | undefined;
  if (!row || !cost) throw PaymentError.of("print_review", "pf.review");
  return {
    meta: { country: ask.country, zone: ask.zone, copies: String(ask.copies), quote: q.id, ...(fileId ? { file: fileId } : {}) },
    offer: {
      unitKzt: q.price.totalKzt,
      maxDiscountKzt: maxDiscount({ firstKzt: q.price.firstKzt, totalKzt: q.price.totalKzt, costFirst: cost.first, rule: row.snapshot.rule as PriceRuleVersion }),
      ...(m.file ? { repeat: true as const } : {}),
    },
  };
}

const told = new Map<string, number>();
/** Обычная скидка (не код) опустила прибыль ниже минимальной: семье «уточняем цену», команде — раз в час на вид. Без семьи и сумм. */
export async function tellLowProfit(sku: string, now = Date.now()): Promise<void> {
  if ((told.get(sku) ?? 0) > now - 3_600_000) return;
  told.set(sku, now);
  await sendAccessAlert(`Печать: со скидкой прибыль ниже минимальной, оплату не открываем. Вид — ${kindOfSku(sku) === "full" ? "«Полная»" : "«Стандарт»"}. Раздел: Админка → Печать → Цены.`).catch(() => undefined);
}
