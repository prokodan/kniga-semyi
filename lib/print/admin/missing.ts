// П3 (#2163): чего не хватает, чтобы включить «По тарифу партнёра». Экран называет каждый недостающий шаг и ведёт туда, где его делают.
// Последнее слово — у publish (П1): он отвечает no_tariff, даже если здесь всё сошлось.
import type { PartnerCard } from "./store";
import type { PrintKind } from "../types";
import { country as countryName, KIND } from "./words";

export interface Missing {
  text: string;
  href: string;
  link: string;
}
/** Что известно о тарифе партнёра на эту страну и вид. */
export interface TariffState {
  partnerId: string;
  live: { currency: string } | null;
  waiting: "us" | "partner" | null;
}

export const tariffHref = (partnerId: string, country: string, kind: PrintKind): string => `/admin/print/prices/tariff?partner=${partnerId}&country=${country}&kind=${kind}`;

export function missingForTariff(o: {
  country: string;
  kind: PrintKind;
  cards: readonly PartnerCard[];
  tariffs: readonly TariffState[];
  /** Валюты со свежим курсом. KZT курса не требует */
  freshRates: readonly string[];
}): Missing[] {
  const what = `${countryName(o.country)}, «${KIND[o.kind]}»`;
  const serving = o.cards.filter((c) => c.countries.some((x) => x.country === o.country && x.kind === o.kind && x.active));
  if (!serving.length) return [{ text: `Ни один партнёр не печатает: ${what}.`, href: "/admin/print/partners", link: "Выбрать партнёра и добавить страну" }];
  const ready = (c: PartnerCard) => {
    const t = o.tariffs.find((x) => x.partnerId === c.partner.id);
    return { t, active: c.partner.status === "active", rate: !t?.live || t.live.currency === "KZT" || o.freshRates.includes(t.live.currency) };
  };
  if (serving.some((c) => { const r = ready(c); return r.active && r.t?.live && r.rate; })) return [];
  const out: Missing[] = [];
  for (const c of serving) {
    const { t, active, rate } = ready(c);
    const name = `«${c.partner.name}»`;
    if (!active) out.push({ text: `Партнёр ${name} сейчас не получает заказы: ${c.partner.status === "paused" ? "он на паузе" : c.partner.status === "draft" ? "это черновик" : "он закрыт"}.`, href: `/admin/print/partners/${c.partner.id}#state`, link: "Открыть карточку партнёра" });
    if (!t?.live) {
      const text = t?.waiting === "partner" ? `Тариф ${name} ждёт нашего ответа.` : t?.waiting === "us" ? `Тариф ${name} ждёт ответа партнёра.` : `С партнёром ${name} ещё не согласован тариф: ${what}.`;
      out.push({ text, href: tariffHref(c.partner.id, o.country, o.kind), link: t?.waiting === "partner" ? "Посмотреть и ответить" : "Открыть тариф" });
    } else if (!rate) out.push({ text: `Нет свежего курса ${t.live.currency}: тариф ${name} не перевести в тенге.`, href: "/admin/print/prices#rates", link: "Поставить курс" });
  }
  return out;
}
