// П4: «Сообщить мне» на Kysely. Одна строка на «страна × семья» (первичный ключ): повтор нажатия ничего не меняет.
import type { DbOrTx } from "../../sql/core";
import type { PrintInterestStore } from "./index";

export class SqlPrintInterest implements PrintInterestStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async add(country: string, familyId: string, now: Date = new Date()) {
    const made = await this.db
      .insertInto("print_interest")
      .values({ country, family_id: familyId, created_at: now.toISOString() })
      .onConflict((oc) => oc.doNothing())
      .returning("country")
      .executeTakeFirst();
    return Boolean(made);
  }

  async has(country: string, familyId: string) {
    return Boolean(await this.db.selectFrom("print_interest").select("country").where("country", "=", country).where("family_id", "=", familyId).executeTakeFirst());
  }

  async counts() {
    const rows = await this.db
      .selectFrom("print_interest")
      .select((eb) => ["country", eb.fn.countAll().as("families")])
      .groupBy("country")
      .execute();
    return rows.map((r) => ({ country: r.country, families: Number(r.families) })).sort(byFamilies);
  }
}

/** Больше семей — выше; поровну — по коду страны. */
export const byFamilies = (a: { country: string; families: number }, b: { country: string; families: number }) => b.families - a.families || a.country.localeCompare(b.country);
