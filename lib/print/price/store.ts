// П1 (docs/v3/PRINT.md §3–§4): что расчёту и тарифам нужно от хранилища. Реализации — lib/db/print/price (память и Kysely), правила — рядом
// (tariffs.ts, rules.ts, pricing.ts): они одни на оба хранилища.
import type { PartnerStatus, PriceScope, PrintKind, PrintOrderStatus, PrintPages } from "../types";
import type { PriceReview } from "./index";
import type { PriceRule, PriceRuleVersion, TariffTerms, TariffVersion } from "./settings";

export type TariffRef = { partnerId: string; country: string; kind: PrintKind };
export type NewTariff = TariffRef & TariffTerms & Pick<TariffVersion, "version" | "proposedBy" | "author" | "replyTo" | "comment"> & { at: string };
export interface TariffDecision {
  status: "accepted" | "declined" | "countered" | "withdrawn";
  by: string | null;
  at: string;
  comment: string | null;
  validFrom?: string;
  validTo?: string | null;
}
export type NewRule = PriceRule & Pick<PriceRuleVersion, "version" | "validFrom" | "author" | "note" | "reverts"> & { at: string };

/** Партнёр, который обслуживает страну и вид: в порядке, в каком ему отдают заказы. */
export interface RoutePartner {
  id: string;
  name: string;
  status: PartnerStatus;
}

export type QuoteStatus = "ok" | "review" | "used" | "replaced";
export interface NewQuote {
  familyId: string;
  country: string;
  zone: string;
  kind: PrintKind;
  copies: number;
  fileId: string | null;
  status: "ok" | "review";
  reviewReason: PriceReview | null;
  firstKzt: number | null;
  copyKzt: number | null;
  totalKzt: number | null;
  partnerId: string | null;
  tariffId: string | null;
  ruleId: string;
  snapshot: Record<string, unknown>;
  expiresAt: string;
  createdAt: string;
}
export type QuoteRow = Omit<NewQuote, "status"> & { id: string; status: QuoteStatus };
<<<<<<< HEAD
export type QuoteAsk = Pick<NewQuote, "familyId" | "country" | "zone" | "kind" | "copies">;
=======
export type QuoteAsk = Pick<NewQuote, "familyId" | "country" | "zone" | "kind" | "copies"> & {
  /** Расчёт по типовой книге (файла ещё нет). С точным не путаем: у них свои «было / стало» */
  typical?: boolean;
};
>>>>>>> p4-int

export interface PriceFile {
  id: string;
  kind: PrintKind;
  pages: PrintPages;
}
/** Заказ печати глазами маршрута: кому его можно передать. */
export interface RouteOrder {
  country: string;
  zone: string;
  kind: PrintKind;
  copies: number;
  /** null — печатного файла у заказа ещё нет */
  pages: PrintPages | null;
  partnerId: string | null;
  status: PrintOrderStatus;
}

export interface PriceStore {
  readonly kind: "memory" | "sql";
  /** Всё внутри fn — одной очередью по ключу (в базе — одна транзакция и замок): номера версий и «одно предложение» не разъезжаются. */
  locked<T>(key: string, fn: (s: PriceStore) => Promise<T>): Promise<T>;

  /** Все версии, новые первыми */
  rules(scope: PriceScope, country: string, kind: PrintKind): Promise<PriceRuleVersion[]>;
  addRule(r: NewRule): Promise<PriceRuleVersion>;

  /** Все версии, новые первыми */
  tariffs(partnerId: string, f?: { country?: string; kind?: PrintKind }): Promise<TariffVersion[]>;
  /** Тариф этого партнёра; чужой — null */
  tariff(id: string, partnerId: string): Promise<TariffVersion | null>;
  addTariff(t: NewTariff): Promise<TariffVersion>;
  /** Ответ пишется один раз: строка уже решена — null */
  decide(id: string, d: TariffDecision): Promise<TariffVersion | null>;

  /** Последний курс каждой валюты */
  rates(): Promise<{ currency: string; kztPerUnit: number; asOf: string; author: string | null }[]>;
  addRate(r: { currency: string; kztPerUnit: number; asOf: string; author: string; at: string }): Promise<void>;

  partnerExists(id: string): Promise<boolean>;
  partners(country: string, kind: PrintKind): Promise<RoutePartner[]>;
  order(printOrderId: string): Promise<RouteOrder | null>;
  /** Готовый файл этой семьи; чужой, не собранный — null */
  file(familyId: string, fileId: string): Promise<PriceFile | null>;

  /** Последний неоплаченный расчёт на то же самое (ok, review) */
  lastQuote(ask: QuoteAsk): Promise<QuoteRow | null>;
  quote(id: string, familyId: string): Promise<QuoteRow | null>;
  addQuote(q: NewQuote): Promise<QuoteRow>;
  /** Меняет состояние, только если оно всё ещё from. false — успели раньше нас */
  setQuote(id: string, from: readonly QuoteStatus[], to: QuoteStatus): Promise<boolean>;

  /** Журнал «не про заказ»: режим, курс. Партнёру не виден — partner_id пуст */
  log(r: { actor: string; action: string; ref: string; at: string }): Promise<void>;
}
