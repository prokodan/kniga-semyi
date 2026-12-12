// Л3 (12.12): org_families и feedback на Kysely (область community, docs/REPOSITORY.md). Только построитель, без сырого SQL.
import type { CommunityStore, FeedbackRow, NewFeedback } from "@/lib/community/store";
import type { DbOrTx } from "@/lib/db/sql/core";

export class SqlCommunityStore implements CommunityStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async linkOrg(familyId: string, orgRef: string) {
    await this.db
      .insertInto("org_families")
      .values({ family_id: familyId, org_ref: orgRef })
      .onConflict((oc) => oc.column("family_id").doNothing())
      .execute();
  }

  async orgOf(familyId: string) {
    const row = await this.db.selectFrom("org_families").select("org_ref").where("family_id", "=", familyId).executeTakeFirst();
    return row?.org_ref ?? null;
  }

  async orgBooks(orgRef: string, since: Date) {
    const [all, recent] = await Promise.all([
      this.db.selectFrom("org_families").select((eb) => eb.fn.countAll<number>().as("n")).where("org_ref", "=", orgRef).executeTakeFirst(),
      this.db
        .selectFrom("org_families")
        .select((eb) => eb.fn.countAll<number>().as("n"))
        .where("org_ref", "=", orgRef)
        .where("created_at", ">=", since.toISOString())
        .executeTakeFirst(),
    ]);
    return { total: Number(all?.n ?? 0), today: Number(recent?.n ?? 0) };
  }

  async addFeedback(f: NewFeedback): Promise<FeedbackRow> {
    return this.db
      .insertInto("feedback")
      .values({ family_short: f.familyShort, page: f.page, kind: f.kind, message: f.message, device: f.device })
      .returning(["id", "family_short", "page", "kind", "message", "device", "created_at"])
      .executeTakeFirstOrThrow();
  }

  async listFeedback(limit: number): Promise<FeedbackRow[]> {
    return this.db
      .selectFrom("feedback")
      .select(["id", "family_short", "page", "kind", "message", "device", "created_at"])
      .orderBy("created_at", "desc")
      .limit(limit)
      .execute();
  }
}
