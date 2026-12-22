// С1: country_gate_daily на Kysely (область countryGate, docs/REPOSITORY.md). Только построитель, без сырого SQL.
import type { DbOrTx } from "@/lib/db/sql/core";
import type { CountryGateStore } from "./store";

export class SqlCountryGateStore implements CountryGateStore {
  constructor(private db: DbOrTx) {}

  async add(country: string, day: string) {
    await this.db
      .insertInto("country_gate_daily")
      .values({ country, day, shown: 1 })
      .onConflict((oc) => oc.columns(["day", "country"]).doUpdateSet((eb) => ({ shown: eb("country_gate_daily.shown", "+", 1) })))
      .execute();
  }

  async totals(since: string) {
    const rows = await this.db
      .selectFrom("country_gate_daily")
      .select((eb) => ["country", eb.fn.sum<number>("shown").as("shown")])
      .where("day", ">=", since)
      .groupBy("country")
      .execute();
    return rows.map((r) => ({ country: r.country, shown: Number(r.shown) })).sort((a, b) => b.shown - a.shown || a.country.localeCompare(b.country));
  }
}
