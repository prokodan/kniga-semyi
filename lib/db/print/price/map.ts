// П1: строка таблицы ↔ типы порта — одно место на память и на Kysely.
import type { Selectable } from "kysely";
import type { PriceReview } from "@/lib/print/price";
import type { PriceRuleVersion, TariffVersion } from "@/lib/print/price/settings";
import type { NewQuote, NewRule, NewTariff, QuoteRow, QuoteStatus, RouteOrder } from "@/lib/print/price/store";
import type { PriceMode, PriceScope, PrintKind, PrintOrderStatus, PrintPages, PrintTariffBody, TariffStatus } from "@/lib/print/types";
import type { DB } from "../../sql/schema";

type R<T extends keyof DB> = Selectable<DB[T]>;

export const asRule = (r: R<"print_price_rules">): PriceRuleVersion => ({
  id: r.id,
  version: r.version,
  scope: r.scope as PriceScope,
  country: r.country,
  kind: r.kind as PrintKind,
  mode: r.mode as PriceMode,
  fixedKzt: r.fixed_kzt,
  fixedCopyKzt: r.fixed_copy_kzt,
  profitKzt: r.profit_kzt,
  copyProfitKzt: r.copy_profit_kzt,
  digitalCostKzt: r.digital_cost_kzt,
  acquiringBp: r.acquiring_bp,
  turnoverBp: r.turnover_bp,
  vatMode: r.vat_mode as "none" | "payer",
  vatBp: r.vat_bp,
  roundStep: r.round_step,
  roundTail: r.round_tail,
  minPriceKzt: r.min_price_kzt,
  maxPriceKzt: r.max_price_kzt,
  minProfitKzt: r.min_profit_kzt,
  packagePages: r.package_pages,
  setExtraKzt: r.set_extra_kzt,
  quoteDays: r.quote_days,
  rateDays: r.rate_days,
  validFrom: r.valid_from,
  author: r.author,
  note: r.note,
  reverts: r.reverts,
});

export const ruleValues = (r: NewRule) => ({
  scope: r.scope,
  country: r.country,
  kind: r.kind,
  version: r.version,
  mode: r.mode,
  fixed_kzt: r.fixedKzt,
  fixed_copy_kzt: r.fixedCopyKzt,
  profit_kzt: r.profitKzt,
  copy_profit_kzt: r.copyProfitKzt,
  digital_cost_kzt: r.digitalCostKzt,
  acquiring_bp: r.acquiringBp,
  turnover_bp: r.turnoverBp,
  vat_mode: r.vatMode,
  vat_bp: r.vatBp,
  round_step: r.roundStep,
  round_tail: r.roundTail,
  min_price_kzt: r.minPriceKzt,
  max_price_kzt: r.maxPriceKzt,
  min_profit_kzt: r.minProfitKzt,
  package_pages: r.packagePages,
  set_extra_kzt: r.setExtraKzt,
  quote_days: r.quoteDays,
  rate_days: r.rateDays,
  valid_from: r.validFrom,
  author: r.author,
  note: r.note,
  reverts: r.reverts,
  created_at: r.at,
});

export const asTariff = (r: R<"print_tariffs">): TariffVersion => ({
  id: r.id,
  partnerId: r.partner_id,
  country: r.country,
  kind: r.kind as PrintKind,
  version: r.version,
  status: r.status as TariffStatus,
  proposedBy: r.proposed_by as "us" | "partner",
  author: r.author,
  replyTo: r.reply_to,
  currency: r.currency,
  vatIncluded: r.vat_included,
  vatBp: r.vat_bp,
  leadDays: r.lead_days,
  minPages: r.min_pages,
  maxPages: r.max_pages,
  body: r.body as unknown as PrintTariffBody,
  comment: r.comment,
  validFrom: r.valid_from,
  validTo: r.valid_to,
  createdAt: r.created_at,
  decidedAt: r.decided_at,
});

/** Без body: память кладёт его как есть, база — через json(). */
export const tariffValues = (t: NewTariff) => ({
  partner_id: t.partnerId,
  country: t.country,
  kind: t.kind,
  version: t.version,
  status: "proposed",
  proposed_by: t.proposedBy,
  author: t.author,
  reply_to: t.replyTo,
  currency: t.currency,
  vat_included: t.vatIncluded,
  vat_bp: t.vatBp,
  lead_days: t.leadDays,
  min_pages: t.minPages,
  max_pages: t.maxPages,
  comment: t.comment,
  created_at: t.at,
});

export const asQuote = (r: R<"print_quotes">): QuoteRow => ({
  id: r.id,
  familyId: r.family_id,
  country: r.country,
  zone: r.zone,
  kind: r.kind as PrintKind,
  copies: r.copies,
  fileId: r.file_id,
  status: r.status as QuoteStatus,
  reviewReason: r.review_reason as PriceReview | null,
  firstKzt: r.first_kzt,
  copyKzt: r.copy_kzt,
  totalKzt: r.total_kzt,
  partnerId: r.partner_id,
  tariffId: r.tariff_id,
  ruleId: r.rule_id,
  snapshot: r.snapshot as Record<string, unknown>,
  expiresAt: r.expires_at,
  createdAt: r.created_at,
});

/** Без snapshot — по той же причине, что body у тарифа. */
export const quoteValues = (q: NewQuote) => ({
  family_id: q.familyId,
  country: q.country,
  zone: q.zone,
  kind: q.kind,
  copies: q.copies,
  file_id: q.fileId,
  status: q.status as string,
  review_reason: q.reviewReason,
  first_kzt: q.firstKzt,
  copy_kzt: q.copyKzt,
  total_kzt: q.totalKzt,
  partner_id: q.partnerId,
  tariff_id: q.tariffId,
  rule_id: q.ruleId,
  expires_at: q.expiresAt,
  created_at: q.createdAt,
});

type Counted = { pages: number | null; pages_bw: number | null; pages_color: number | null; pages_photo: number | null };
export function pagesOf(r: Counted, blank: number | null = 0): PrintPages | null {
  if (r.pages === null || r.pages_bw === null || r.pages_color === null || r.pages_photo === null) return null;
  return { total: r.pages, bw: r.pages_bw, color: r.pages_color, photo: r.pages_photo, blank: blank ?? 0 };
}

export const asRouteOrder = (r: Pick<R<"print_orders">, "country" | "zone" | "kind" | "copies" | "partner_id" | "status"> & Counted): RouteOrder => ({
  country: r.country,
  zone: r.zone,
  kind: r.kind as PrintKind,
  copies: r.copies,
  pages: pagesOf(r),
  partnerId: r.partner_id,
  status: r.status as PrintOrderStatus,
});
