// Р3а: person_links на Kysely (область links, docs/REPOSITORY.md). Только построитель, без сырого SQL.
import type { DbOrTx } from "@/lib/db/sql/core";
import type { PersonLink } from "@/lib/types";
import { byAge, pairOf, type BookPerson, type LinkRow, type LinkStore } from "./store";

const SCOPE = "family";

export class SqlLinkStore implements LinkStore {
  constructor(private db: DbOrTx) {}

  async among(familyIds: readonly string[]): Promise<LinkRow[]> {
    if (familyIds.length < 2) return [];
    const rows = await this.db
      .selectFrom("person_links")
      .select(["family_a", "person_a", "family_b", "person_b", "origin", "state", "created_at"])
      .where("scope", "=", SCOPE)
      .where("family_a", "in", [...familyIds])
      .where("family_b", "in", [...familyIds])
      .execute();
    return rows.map((r) => ({ ...r, origin: r.origin as LinkRow["origin"], state: r.state as LinkRow["state"], created_at: new Date(r.created_at).toISOString() })).sort(byAge);
  }

  async addAuto(a: BookPerson, b: BookPerson, by: string | null): Promise<boolean> {
    const pair = pairOf(a, b);
    if (!pair) return false;
    const row = await this.db
      .insertInto("person_links")
      .values({ ...pair, scope: SCOPE, origin: "auto", state: "active", created_by: by })
      .onConflict((oc) => oc.columns(["scope", "person_a", "person_b"]).doNothing())
      .returning("id")
      .executeTakeFirst();
    return Boolean(row);
  }

  async decide(a: BookPerson, b: BookPerson, state: PersonLink["state"], by: string | null): Promise<void> {
    const pair = pairOf(a, b);
    if (!pair) return;
    const set = { origin: "manual", state, created_by: by, updated_at: new Date().toISOString() };
    await this.db
      .insertInto("person_links")
      .values({ ...pair, scope: SCOPE, ...set })
      .onConflict((oc) => oc.columns(["scope", "person_a", "person_b"]).doUpdateSet(set))
      .execute();
  }

  async narratorTreeBy(familyId: string): Promise<string | null> {
    return (await this.db.selectFrom("families").select("narrator_tree_by").where("id", "=", familyId).executeTakeFirst())?.narrator_tree_by ?? null;
  }

  async setNarratorTree(familyId: string, by: string | null): Promise<boolean> {
    return Boolean(await this.db.updateTable("families").set({ narrator_tree_by: by }).where("id", "=", familyId).returning("id").executeTakeFirst());
  }
}
