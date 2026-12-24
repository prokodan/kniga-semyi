import "server-only";
// Ц3: заявки и оформление центров на Kysely. Контракт — ./types.ts, двойник в памяти — ./memory.ts.
import { isOrgId } from "@/lib/centers/ids";
import { isClosedCountry } from "@/lib/regions/country-gate";
import type { OrgBrandRow, OrgRow } from "@/lib/types";
import { withTx, type DbOrTx } from "../../sql/core";
import { writeEvent } from "../sql";
import type { CenterActor } from "../types";
import { brandOpen } from "./rules";
import { NEW_BRAND, SETUP_SKIP, skipped, type ApplyStore, type BrandPatch, type NewApplication, type SetupSkip } from "./types";

type Head = Pick<OrgRow, "status" | "country" | "setup_step">;

export class SqlApplyStore implements ApplyStore {
  constructor(private db: DbOrTx) {}

  async submit(a: NewApplication, actor: CenterActor) {
    if (isClosedCountry(a.country)) return "closed" as const;
    return withTx(this.db, async (tx) => {
      // замок на аккаунте: два нажатия подряд не заведут два центра
      await tx.selectFrom("accounts").select("id").where("id", "=", a.accountId).forUpdate().executeTakeFirstOrThrow();
      const open = await tx.selectFrom("orgs").select("id").where("created_by", "=", a.accountId).where("status", "in", ["draft", "review"]).executeTakeFirst();
      if (open) return "open" as const;
      const now = new Date().toISOString();
      await tx
        .insertInto("orgs")
        .values({
          id: a.id,
          name: a.name,
          kind: a.kind,
          country: a.country,
          city: a.city,
          tz: a.tz,
          contact_enc: a.contactEnc,
          status: "review",
          created_by: a.accountId,
          submitted_at: now,
        })
        .execute();
      await tx.insertInto("org_members").values({ org_id: a.id, account_id: a.accountId, role: "manager" }).execute();
      await writeEvent(tx, a.id, actor, "center_applied", null);
      return "ok" as const;
    });
  }

  private async locked<R>(orgId: string, none: R, run: (tx: DbOrTx, org: Head) => Promise<R>): Promise<R> {
    if (!isOrgId(orgId)) return none;
    return withTx(this.db, async (tx) => {
      const org = await tx.selectFrom("orgs").select(["status", "country", "setup_step"]).where("id", "=", orgId).forNoKeyUpdate().executeTakeFirst();
      return org ? run(tx, org as Head) : none;
    });
  }

  private decide(orgId: string, next: { status: "active"; active_at: string } | { status: "declined"; decline_reason: string }, actor: CenterActor, action: string) {
    return this.locked<"ok" | "gone" | "closed">(orgId, "gone", async (tx, org) => {
      if (org.status !== "review") return "gone";
      if (next.status === "active" && isClosedCountry(org.country)) return "closed";
      await tx.updateTable("orgs").set(next).where("id", "=", orgId).execute();
      await writeEvent(tx, orgId, actor, action, null);
      return "ok";
    });
  }

  confirm(orgId: string, actor: CenterActor) {
    return this.decide(orgId, { status: "active", active_at: new Date().toISOString() }, actor, "center_confirmed");
  }

  decline(orgId: string, reason: string, actor: CenterActor) {
    return this.decide(orgId, { status: "declined", decline_reason: reason }, actor, "center_declined");
  }

  private async look(tx: DbOrTx, orgId: string, patch: Partial<Omit<OrgBrandRow, "org_id" | "updated_at">>) {
    const enc = <T extends { greeting?: Record<string, string> }>(v: T) => ({ ...v, ...(v.greeting ? { greeting: JSON.stringify(v.greeting) } : {}) });
    const updated_at = new Date().toISOString();
    await tx
      .insertInto("org_brand")
      .values({ org_id: orgId, ...enc({ ...NEW_BRAND, ...patch }), updated_at } as never)
      .onConflict((oc) => oc.column("org_id").doUpdateSet({ ...enc(patch), updated_at } as never))
      .execute();
  }

  saveBrand(orgId: string, { name, city, ...look }: BrandPatch, actor: CenterActor) {
    return this.locked(orgId, false, async (tx, org) => {
      if (!brandOpen(org.status)) return false;
      const head = { ...(name === undefined ? {} : { name }), ...(city === undefined ? {} : { city }) };
      if (Object.keys(head).length) await tx.updateTable("orgs").set(head).where("id", "=", orgId).execute();
      if (Object.keys(look).length) await this.look(tx, orgId, look);
      await writeEvent(tx, orgId, actor, "brand_saved", null);
      return true;
    });
  }

  setLogo(orgId: string, path: string | null, actor: CenterActor) {
    return this.locked<string | null | undefined>(orgId, undefined, async (tx, org) => {
      if (!brandOpen(org.status)) return undefined;
      const before = await tx.selectFrom("org_brand").select("logo_path").where("org_id", "=", orgId).executeTakeFirst();
      await this.look(tx, orgId, { logo_path: path });
      await writeEvent(tx, orgId, actor, path ? "logo_saved" : "logo_removed", null);
      return before?.logo_path ?? null;
    });
  }

  skipSetup(orgId: string, step: SetupSkip, actor: CenterActor) {
    return this.locked(orgId, false, async (tx, org) => {
      if (!brandOpen(org.status)) return false;
      if (!skipped(org.setup_step, step)) {
        await tx.updateTable("orgs").set({ setup_step: org.setup_step | SETUP_SKIP[step] }).where("id", "=", orgId).execute();
        await writeEvent(tx, orgId, actor, "setup_skipped", null);
      }
      return true;
    });
  }
}
