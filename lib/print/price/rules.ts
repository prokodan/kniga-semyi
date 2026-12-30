// П1 (docs/v3/PRINT.md §3.3): режим и настройки цены версиями, курс валют. Строка не меняется: «Вернуть прежний режим» — новая версия.
import { isCurrency, ruleOk } from "./formula";
import { findRoute } from "./route";
import type { PriceRuleVersion, PrintRules } from "./settings";
import type { PriceStore } from "./store";
import { cut } from "./tariffs";

/** Действует последняя по началу из наступивших; начало одно — старшая версия. */
export function liveRule(all: readonly PriceRuleVersion[], at: Date): PriceRuleVersion | null {
  const now = at.getTime();
  return all.filter((r) => Date.parse(r.validFrom) <= now).sort((a, b) => Date.parse(b.validFrom) - Date.parse(a.validFrom) || b.version - a.version)[0] ?? null;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function createRules(store: PriceStore, clock: () => Date = () => new Date(), changed: () => void = () => {}): PrintRules {
  return {
    live: async (scope, country, kind, at) => liveRule(await store.rules(scope, country, kind), at ?? clock()),
    history: (scope, country, kind) => store.rules(scope, country, kind),

    async publish(o) {
      const now = clock();
      const from = Math.max(o.validFrom.getTime(), now.getTime());
      if (!ruleOk(o.rule) || !(from <= now.getTime() + 366 * 86_400_000)) return { ok: false, code: "bad" };
      const { scope, country, kind } = o.rule;
      const r = await store.locked(`print_rule:${scope}:${country}:${kind}`, async (s): ReturnType<PrintRules["publish"]> => {
        const all = await s.rules(scope, country, kind);
        const last = all[0]?.version ?? 0;
        if (last !== o.after) return { ok: false, code: "stale" };
        if (o.reverts && !all.some((v) => v.id === o.reverts)) return { ok: false, code: "bad" };
        // тариф должен действовать в день начала, а не сегодня: предложение могли принять на будущее
        if (o.rule.mode === "tariff" && !(await findRoute(s, country, kind, new Date(from))).route) return { ok: false, code: "no_tariff" };
        const rule = await s.addRule({ ...o.rule, version: last + 1, validFrom: new Date(from).toISOString(), author: cut(o.author, 80), note: cut(o.note, 500), reverts: o.reverts ?? null, at: now.toISOString() });
        await s.log({ actor: cut(o.author, 80) ?? "admin", action: o.reverts ? "price_revert" : "price_rule", ref: `${scope}:${country}:${kind}:v${rule.version}:${rule.mode}`, at: now.toISOString() });
        return { ok: true, rule };
      });
      if (r.ok) changed();
      return r;
    },

    rates: () => store.rates(),
    async setRate(o) {
      const now = clock();
      const day = DAY.test(o.asOf) ? Date.parse(`${o.asOf}T00:00:00Z`) : Number.NaN;
      // «сегодня» в Алматы наступает на пять часов раньше, чем по Гринвичу
      if (!isCurrency(o.currency) || o.currency === "KZT" || !(o.kztPerUnit >= 0.000001 && o.kztPerUnit < 10_000_000) || !(day <= now.getTime() + 86_400_000)) throw new Error("print_rate_bad");
      await store.locked(`print_rate:${o.currency}`, async (s) => {
        await s.addRate({ currency: o.currency, kztPerUnit: o.kztPerUnit, asOf: o.asOf, author: cut(o.author, 80) ?? "admin", at: now.toISOString() });
        await s.log({ actor: cut(o.author, 80) ?? "admin", action: "rate", ref: `${o.currency}:${o.asOf}`, at: now.toISOString() });
      });
      changed();
    },
  };
}
