// П4 (docs/v3/PRINT.md §3): что экран «Печатная книга» знает о цене и макете. Чистый модуль: его читают сервер, форма и тесты.
import { isPrintKind, type FamilyPrintState, type PrintKind } from "@/lib/print/types";

/** Цена для экрана: без режима и прочих внутренних слов. */
export interface PriceShown {
  kind: PrintKind;
  copies: number;
  firstKzt: number;
  copyKzt: number;
  totalKzt: number;
}

/** Почему пока «примерно»: что осталось до точной цены. */
export type EstimateWhy =
  /** Сначала электронная книга: печатать пока нечего, её цену зачтём */
  | "digital_first"
  /** Электронная книга есть, макет ещё не просили */
  | "not_started"
  | "building"
  | "failed"
  /** Книга изменилась после макета: собрать заново */
  | "stale"
  /** Макет сейчас собрать негде */
  | "files_off";

export interface LayoutShown {
  id: string;
  pages: number;
  photosSmall: number;
  confirmed: boolean;
}

export type PrintBookView =
  | { state: "closed" }
  | { state: "soon"; notified: boolean }
  /** «Уточняем цену»: оплаты нет, макет — если уже собран — посмотреть можно */
  | { state: "review" }
  | { state: "estimate"; price: PriceShown; why: EstimateWhy }
  | { state: "exact"; price: PriceShown; expiresAt: string; beforeKzt: number | null; file: LayoutShown };

/** Шаги заказа, которые видит семья, — по порядку. */
export const PRINT_STEPS: readonly FamilyPrintState[] = ["paid", "printing", "sent", "delivered"];
/** Из двух отметок о заказе — та, что дальше */
export const laterStep = (a: FamilyPrintState, b: FamilyPrintState): FamilyPrintState => (PRINT_STEPS.indexOf(a) > PRINT_STEPS.indexOf(b) ? a : b);

/** Заказ печати на странице книги. */
export interface PrintOrderShown {
  orderId: string;
  state: FamilyPrintState;
  copies: number | null;
  tracking: string | null;
  carrier: string | null;
}

/** Тариф оплаты для вида: по нему оплата узнаёт товар. Обратно — kindOfPlan. */
export const PLAN_OF_KIND: Readonly<Record<PrintKind, string>> = { standard: "print-1", full: "print-2" };
export const kindOfPlan = (plan: string | null | undefined): PrintKind | null => (plan === "print-1" ? "standard" : plan === "print-2" ? "full" : null);

/** Оплата книги без печати: печать продаётся на своём экране. */
export const digitalOnly = <P extends { product: string }>(plans: readonly P[]): P[] => plans.filter((p) => p.product !== "print");

/** Адрес экрана печати. Вид — только известный. */
export function printBookPath(token: string, o: { kind?: string | null; failed?: boolean; promo?: string | null } = {}): string {
  const q = new URLSearchParams();
  if (isPrintKind(o.kind)) q.set("kind", o.kind);
  if (o.failed) q.set("pay", "failed");
  if (o.promo) q.set("promo", o.promo);
  const s = q.toString();
  return `/print-book/${encodeURIComponent(token)}${s ? `?${s}` : ""}`;
}
