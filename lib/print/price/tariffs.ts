// П1 (docs/v3/PRINT.md §3.5): цена обоюдно — версии тарифа и ответы сторон. Наших денег (прибыль, цена семьи, настройки) в этом файле нет и
// быть не может: порт читает кабинет типографии.
import { isPartnerId } from "../partners";
import type { PrintKind } from "../types";
import { isCountry, partnerSum, termsOk } from "./formula";
import type { PrintTariffs, TariffTerms, TariffVersion } from "./settings";
import type { PriceStore, TariffRef } from "./store";

const YEAR = 366 * 86_400_000;
export const cut = (s: string | null | undefined, max: number): string | null => s?.trim().slice(0, max) || null;
const kindOk = (k: unknown): k is PrintKind => k === "standard" || k === "full";
const tariffKey = (r: TariffRef) => `print_tariff:${r.partnerId}:${r.country}:${r.kind}`;

/** Только известные поля: лишнее из формы в базу не попадает. */
function clean(t: TariffTerms): TariffTerms {
  const b = t.body;
  const common = { runDiscounts: b.runDiscounts.map((d) => ({ from: d.from, bp: d.bp })), packaging: b.packaging, delivery: b.delivery.map((d) => ({ zone: d.zone, price: d.price })) };
  return {
    currency: t.currency,
    vatIncluded: t.vatIncluded,
    vatBp: t.vatBp,
    leadDays: t.leadDays,
    minPages: t.minPages,
    maxPages: t.maxPages,
    body:
      b.shape === "pages"
        ? { ...common, shape: "pages", base: b.base, includedPages: b.includedPages, extraBw: b.extraBw, extraColor: b.extraColor, photoPage: b.photoPage }
        : { ...common, shape: "steps", steps: b.steps.map((s) => ({ upTo: s.upTo, price: s.price })) },
  };
}

/**
 * Действует принятая версия с самым поздним началом из уже наступивших. Она кончилась — тарифа нет: прежняя, которую она сменила, сама не
 * возвращается, об этом стороны не договаривались.
 */
export function liveTariff(all: readonly TariffVersion[], at: Date): TariffVersion | null {
  const now = at.getTime();
  const last = all
    .filter((t) => t.status === "accepted" && t.validFrom !== null && Date.parse(t.validFrom) <= now)
    .sort((a, b) => Date.parse(b.validFrom!) - Date.parse(a.validFrom!) || b.version - a.version)[0];
  return last && (last.validTo === null || Date.parse(last.validTo) > now) ? last : null;
}

export function createTariffs(store: PriceStore, clock: () => Date = () => new Date(), changed: () => void = () => {}): PrintTariffs {
  const add = async (s: PriceStore, r: TariffRef, o: { side: "us" | "partner"; author: string | null; terms: TariffTerms; comment?: string; replyTo: string | null }) => {
    const last = (await s.tariffs(r.partnerId, r))[0]?.version ?? 0;
    return s.addTariff({ partnerId: r.partnerId, country: r.country, kind: r.kind, ...clean(o.terms), version: last + 1, proposedBy: o.side, author: cut(o.author, 80), replyTo: o.replyTo, comment: cut(o.comment, 500), at: clock().toISOString() });
  };

  return {
    async live(r, at) {
      return isPartnerId(r.partnerId) ? liveTariff(await store.tariffs(r.partnerId, { country: r.country, kind: r.kind }), at ?? clock()) : null;
    },

    history: async (partnerId, f) => (isPartnerId(partnerId) ? store.tariffs(partnerId, f) : []),

    async propose(o) {
      if (!isPartnerId(o.partnerId) || !(await store.partnerExists(o.partnerId))) return { ok: false, code: "not_found" };
      if (!isCountry(o.country) || !kindOk(o.kind) || !termsOk(o.terms)) return { ok: false, code: "bad" };
      return store.locked(tariffKey(o), async (s): ReturnType<PrintTariffs["propose"]> => {
        if ((await s.tariffs(o.partnerId, { country: o.country, kind: o.kind })).some((t) => t.status === "proposed")) return { ok: false, code: "open" };
        return { ok: true, tariff: await add(s, o, { ...o, replyTo: null }) };
      });
    },

    async answer(o) {
      const seen = isPartnerId(o.id) && isPartnerId(o.partnerId) ? await store.tariff(o.id, o.partnerId) : null;
      if (!seen) return { ok: false, code: "not_found" };
      const r = await store.locked(tariffKey(seen), async (s): ReturnType<PrintTariffs["answer"]> => {
        const t = await s.tariff(o.id, o.partnerId);
        if (!t) return { ok: false, code: "not_found" };
        if (t.status !== "proposed") return { ok: false, code: "decided" };
        if (t.proposedBy === o.side) return { ok: false, code: "own" };
        const now = clock();
        const said = o.answer === "counter" ? null : cut(o.comment, 500);
        // слова автора предложения не теряем: ответ дописываем ниже
        const comment = said ? (t.comment ? `${t.comment}\n↩ ${said}` : `↩ ${said}`).slice(0, 500) : t.comment;
        const decision = { by: cut(o.author, 80), at: now.toISOString(), comment };
        if (o.answer === "counter") {
          if (!termsOk(o.terms)) return { ok: false, code: "bad" };
          if (!(await s.decide(t.id, { ...decision, status: "countered" }))) return { ok: false, code: "decided" };
          return { ok: true, tariff: await add(s, t, { side: o.side, author: o.author, terms: o.terms, comment: o.comment, replyTo: t.id }) };
        }
        if (o.answer === "decline") {
          const done = await s.decide(t.id, { ...decision, status: "declined" });
          return done ? { ok: true, tariff: done } : { ok: false, code: "decided" };
        }
        // задним числом цену не меняем: «с сегодняшнего дня» — это с этой минуты
        const from = Math.max(o.validFrom.getTime(), now.getTime());
        const till = o.validTo?.getTime() ?? null;
        if (!(from <= now.getTime() + YEAR) || (till !== null && !(till > from))) return { ok: false, code: "bad" };
        const done = await s.decide(t.id, { ...decision, status: "accepted", validFrom: new Date(from).toISOString(), validTo: till === null ? null : new Date(till).toISOString() });
        return done ? { ok: true, tariff: done } : { ok: false, code: "decided" };
      });
      if (r.ok && o.answer === "accept") changed();
      return r;
    },

    async withdraw(o) {
      const t = isPartnerId(o.id) && isPartnerId(o.partnerId) ? await store.tariff(o.id, o.partnerId) : null;
      if (!t || t.proposedBy !== o.side) return false;
      return (await store.decide(t.id, { status: "withdrawn", by: t.author, at: clock().toISOString(), comment: t.comment })) !== null;
    },

    sum: (terms, o) => (termsOk(terms) ? partnerSum(terms, o) : null),
  };
}
