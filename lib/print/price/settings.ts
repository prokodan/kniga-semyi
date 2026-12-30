import "server-only";
// Порт тарифов и настроек цены (docs/v3/PRINT.md §3). Владелец — П1: хранилище и правила. Экраны: кабинет типографии (П2) — только PrintTariffs,
// админка (П3) — оба. Всё версиями: строка после решения не меняется, видно, кто и когда. null — флаг выключен или хранилища нет.
import { priceStore } from "@/lib/db/print/price";
import { printPartnersOn } from "../on";
import type { PriceMode, PriceScope, PrintKind, PrintPages, PrintSide, PrintTariffBody, TariffStatus } from "../types";
import { dropFrom } from "./from-cache";
import { createRules } from "./rules";
import { createTariffs } from "./tariffs";

export interface TariffTerms {
  currency: string;
  vatIncluded: boolean;
  vatBp: number;
  leadDays: number;
  minPages: number;
  maxPages: number;
  body: PrintTariffBody;
}

export interface TariffVersion extends TariffTerms {
  id: string;
  partnerId: string;
  country: string;
  kind: PrintKind;
  version: number;
  status: TariffStatus;
  proposedBy: "us" | "partner";
  /** Имя или роль автора — видят обе стороны */
  author: string | null;
  replyTo: string | null;
  comment: string | null;
  validFrom: string | null;
  validTo: string | null;
  createdAt: string;
  decidedAt: string | null;
}

type Side = Extract<PrintSide, "us" | "partner">;
/** open — у пары «партнёр — страна — вид» уже ждёт ответа предложение; own — на своё не отвечают; bad — цифры не сходятся */
export type TariffRefusal = "not_found" | "open" | "own" | "decided" | "bad";
type Ref = { partnerId: string; country: string; kind: PrintKind };

export interface PrintTariffs {
  live(ref: Ref, at?: Date): Promise<TariffVersion | null>;
  history(partnerId: string, f?: { country?: string; kind?: PrintKind }): Promise<TariffVersion[]>;
  propose(o: Ref & { side: Side; author: string | null; terms: TariffTerms; comment?: string }): Promise<{ ok: true; tariff: TariffVersion } | { ok: false; code: TariffRefusal }>;
  /** Ответ другой стороны. accept — новая цена с validFrom (в прошлом — с этой минуты) до validTo, если назвали срок; counter — встречное предложение (terms). partnerId — чей это тариф: чужой — not_found. */
  answer(
    o: { id: string; partnerId: string; side: Side; author: string | null; comment?: string } & ({ answer: "accept"; validFrom: Date; validTo?: Date | null } | { answer: "decline" } | { answer: "counter"; terms: TariffTerms }),
  ): Promise<{ ok: true; tariff: TariffVersion } | { ok: false; code: TariffRefusal }>;
  withdraw(o: { id: string; partnerId: string; side: Side }): Promise<boolean>;
  /** Сумма партнёру за тираж к выплате (цена «без НДС» — вместе с НДС), без наших денег: калькулятор кабинета. null — вне страниц или нет зоны. */
  sum(terms: TariffTerms, o: { pages: PrintPages; copies: number; zone?: string }): number | null;
}

export interface PriceRule {
  scope: PriceScope;
  country: string;
  kind: PrintKind;
  mode: PriceMode;
  fixedKzt: number | null;
  fixedCopyKzt: number | null;
  profitKzt: number;
  copyProfitKzt: number;
  digitalCostKzt: number;
  acquiringBp: number;
  turnoverBp: number;
  vatMode: "none" | "payer";
  vatBp: number;
  roundStep: number;
  roundTail: number;
  minPriceKzt: number;
  maxPriceKzt: number;
  minProfitKzt: number;
  packagePages: number | null;
  setExtraKzt: number | null;
  quoteDays: number;
  rateDays: number;
}
export interface PriceRuleVersion extends PriceRule {
  id: string;
  version: number;
  validFrom: string;
  author: string | null;
  note: string | null;
  reverts: string | null;
}

export interface PrintRules {
  live(scope: PriceScope, country: string, kind: PrintKind, at?: Date): Promise<PriceRuleVersion | null>;
  history(scope: PriceScope, country: string, kind: PrintKind): Promise<PriceRuleVersion[]>;
  /** Новая версия. no_tariff — «По тарифу» без действующего тарифа; stale — пока смотрели, вышла другая версия (after). */
  publish(o: { rule: PriceRule; validFrom: Date; author: string; note?: string; reverts?: string; after: number }): Promise<{ ok: true; rule: PriceRuleVersion } | { ok: false; code: "no_tariff" | "stale" | "bad" }>;
  rates(): Promise<{ currency: string; kztPerUnit: number; asOf: string; author: string | null }[]>;
  /** Новый курс. Неверная валюта, число или дата из будущего — ошибка print_rate_bad. */
  setRate(o: { currency: string; kztPerUnit: number; asOf: string; author: string }): Promise<void>;
}

const now = () => new Date();

export function printTariffs(): PrintTariffs | null {
  const store = printPartnersOn() ? priceStore() : null;
  return store && createTariffs(store, now, dropFrom);
}
export function printRules(): PrintRules | null {
  const store = printPartnersOn() ? priceStore() : null;
  return store && createRules(store, now, dropFrom);
}
