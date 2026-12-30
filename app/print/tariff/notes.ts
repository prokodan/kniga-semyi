// П2: чем закончилось действие с тарифом — ?r= в адресе.
import type { Key } from "@/lib/i18n/dict/ru";
import type { TariffField } from "@/lib/print/partner/tariff-form";

export const TARIFF_NOTES = {
  sent: "pp.t.r.sent",
  accepted: "pp.t.r.accepted",
  declined: "pp.t.r.declined",
  withdrawn: "pp.t.r.withdrawn",
  open: "pp.t.r.open",
  decided: "pp.t.r.decided",
  bad: "pp.t.r.bad",
  date: "pp.t.r.date",
  denied: "pp.r.denied",
  err: "pp.r.err",
} as const satisfies Record<string, Key>;
export type TariffNote = keyof typeof TARIFF_NOTES;
export const isTariffNote = (r: unknown): r is TariffNote => typeof r === "string" && Object.hasOwn(TARIFF_NOTES, r);
export const isGoodTariffNote = (r: TariffNote): boolean => ["sent", "accepted", "declined", "withdrawn"].includes(r);

/** Форма цены осталась на экране: какое поле поправить или что ответил сервер. */
export type TermsState = { field: TariffField } | { note: TariffNote } | null;
