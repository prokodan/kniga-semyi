// Р5а: таблицы Рода на Kysely (область rod, docs/REPOSITORY.md). Только построитель, без сырого SQL. Чужие строки книги (люди, рассказчики,
// владелец) читаем только как id и число — имён здесь не бывает.
import { headsOf } from "./alias";
import { withTx, xactLock, type DbOrTx, type Tx } from "@/lib/db/sql/core";
import type { RodConsent, RodEvent, RodExclusion, RodInvite, RodKinClaim, RodLink, RodMember } from "@/lib/types";
import type { RodHintRef, RodOp, RodWorld } from "@/lib/rod/state";
import { Away } from "./away";
import { CLAIM, EXCLUSION, INVITE, LINK, MEMBER, ROD_LOCK } from "./columns";
import type { NewConsent, RodAwayInfo, RodReader, RodStore, WorldScope } from "./store";

const EVENT = ["id", "type", "rod_id", "family_id", "about_family", "people", "created_at", "notified_at"] as const;
const CONSENT = ["id", "family_id", "person_id", "kind", "text_version", "account_id", "created_at", "revoked_at"] as const;

/** Время из базы — всегда ISO: правила сравнивают моменты, а память и база должны отдавать одно и то же. */
export const iso = <T extends string | null>(v: T): T => (v === null ? v : (new Date(v as string).toISOString() as T));
/** Порядок замка — один на все Роды: решение читает и меняет несколько Родов сразу, а меняют их редко. */
export const LOCK = ROD_LOCK;

export class SqlRodReader implements RodReader {
  /** away — отложенные строки уехавших книг: запись (change) дополняет ими шаги того же снимка */
  constructor(
    protected readonly db: DbOrTx,
    private readonly away?: Away,
  ) {}

  async world(s: WorldScope): Promise<RodWorld> {
    const away = this.away ?? new Away();
    const fam = [...new Set(s.families ?? [])];
    const found = fam.length
      ? await this.db
          .selectFrom("rod_members")
          .select("rod_id")
          .distinct()
          .where((eb) => eb.or([eb("family_id", "in", fam), eb("sponsor_family", "in", fam)]))
          .execute()
      : [];
    const rods = [...new Set([...(s.rods ?? []), ...found.map((r) => r.rod_id), ...(await away.load(this.db, { families: fam }))])];
    const has = rods.length > 0;
    await away.load(this.db, { rods });
    const members = has ? await this.db.selectFrom("rod_members").select(MEMBER).where("rod_id", "in", rods).execute() : [];
    const links = has ? await this.db.selectFrom("rod_links").select(LINK).where("rod_id", "in", rods).execute() : [];
    const claims = has ? await this.db.selectFrom("rod_kin_claims").select(CLAIM).where("rod_id", "in", rods).execute() : [];
    const hints = has
      ? await this.db.selectFrom("rod_hints").select(["id", "rod_id", "from_family", "to_family", "person_id"]).where("rod_id", "in", rods).where("state", "=", "pending").execute()
      : [];
    const invites =
      has || fam.length
        ? await this.db
            .selectFrom("rod_invites")
            .select(INVITE)
            .where((eb) => eb.or([...(has ? [eb("rod_id", "in", rods)] : []), ...(fam.length ? [eb("family_id", "in", fam)] : [])]))
            .execute()
        : [];
    const exclusions =
      has || fam.length
        ? await this.db
            .selectFrom("rod_exclusions")
            .select(EXCLUSION)
            .where((eb) =>
              eb.or([
                ...(has ? [eb("rod_id", "in", rods)] : []),
                ...(fam.length
                  ? [
                      eb("family_id", "in", fam),
                      eb("by_family", "in", fam),
                      eb("account_id", "in", eb.selectFrom("family_members").select("family_members.account_id").where("family_members.role", "=", "owner").where("family_members.family_id", "in", fam)),
                    ]
                  : []),
              ]),
            )
            .execute()
        : [];
    const families = [...new Set([...fam, ...members.map((m) => m.family_id), ...invites.map((v) => v.family_id), ...exclusions.map((e) => e.by_family)])];
    const owners = families.length
      ? await this.db.selectFrom("family_members").select(["family_id", "account_id"]).where("role", "=", "owner").where("family_id", "in", families).execute()
      : [];
    const people = families.length
      ? await this.db
          .selectFrom("family_entities")
          .select((eb) => ["family_id", eb.fn.countAll<string>().as("n")])
          .where("kind", "=", "person")
          .where("same_as", "is", null)
          .where("family_id", "in", families)
          .groupBy("family_id")
          .execute()
      : [];
    const world: RodWorld = {
      members: members.map((m) => ({ ...m, requested_at: iso(m.requested_at), joined_at: iso(m.joined_at) }) as RodMember),
      links: links.map((l) => ({ ...l, created_at: iso(l.created_at) }) as RodLink),
      claims: claims.map((c) => ({ ...c, created_at: iso(c.created_at) }) as RodKinClaim),
      hints: hints as RodHintRef[],
      invites: invites.map(inviteRow),
      exclusions: exclusions.map((e) => ({ ...e, created_at: iso(e.created_at) }) as RodExclusion),
      owners: new Map(owners.map((o) => [o.family_id, o.account_id])),
      people: new Map(families.map((f) => [f, Number(people.find((p) => p.family_id === f)?.n ?? 0)])),
    };
    return away.merge(world, new Set(rods));
  }

  async inviteByHash(hash: string): Promise<RodInvite | null> {
    const v = await this.db.selectFrom("rod_invites").select(INVITE).where("token_hash", "=", hash).executeTakeFirst();
    return v ? inviteRow(v) : null;
  }

  async hasPerson(familyId: string, personId: string): Promise<boolean> {
    const r = await this.db
      .selectFrom("family_entities")
      .select("id")
      .where("id", "=", personId)
      .where("family_id", "=", familyId)
      .where("kind", "=", "person")
      .where("same_as", "is", null)
      .executeTakeFirst();
    return Boolean(r);
  }

  async hasStoryteller(familyId: string, storytellerId: string): Promise<boolean> {
    return Boolean(await this.db.selectFrom("storytellers").select("id").where("id", "=", storytellerId).where("family_id", "=", familyId).executeTakeFirst());
  }

  async hidden(familyIds: readonly string[]) {
    if (!familyIds.length) return [];
    const rows = await this.db.selectFrom("rod_hidden").select(["family_id", "person_id"]).where("family_id", "in", [...familyIds]).execute();
    if (!rows.length) return rows;
    const head = await headsOf(this.db, [...new Set(rows.map((r) => r.family_id))]);
    const all = rows.map((r) => ({ family_id: r.family_id, person_id: head(r.person_id) }));
    return [...new Map(all.map((r) => [`${r.family_id} ${r.person_id}`, r])).values()];
  }

  async askedAway(familyId: string, personId: string): Promise<boolean> {
    const rows = await this.db.selectFrom("person_requests").select("person_id").where("family_id", "=", familyId).where("person_id", "is not", null).where("state", "in", ["open", "hidden", "operator"]).execute();
    if (!rows.length) return false;
    const head = await headsOf(this.db, [familyId]);
    return rows.some((r) => head(r.person_id!) === head(personId));
  }
}

const inviteRow = (v: RodInvite): RodInvite => ({
  ...v,
  created_at: iso(v.created_at),
  expires_at: iso(v.expires_at),
  revoked_at: iso(v.revoked_at),
  used_at: iso(v.used_at),
});

export class SqlRodStore extends SqlRodReader implements RodStore {
  async change(fn: Parameters<RodStore["change"]>[0]): Promise<void> {
    await withTx(this.db, async (tx) => {
      await xactLock(tx, ROD_LOCK);
      const away = new Away();
      const { ops, hashes } = await fn(new SqlRodReader(tx, away));
      for (const op of ops) {
        const live = away.route(op);
        if (live) await apply(tx, live, hashes);
      }
      await away.save(tx);
    });
  }

  async requestedBefore(at: string): Promise<string[]> {
    const rows = await this.db.selectFrom("rod_members").select("rod_id").distinct().where("state", "=", "requested").where("requested_at", "<=", at).execute();
    return rows.map((r) => r.rod_id);
  }

  async setHidden(familyId: string, personId: string, hidden: boolean): Promise<void> {
    if (hidden) {
      await this.db
        .insertInto("rod_hidden")
        .values({ family_id: familyId, person_id: personId })
        .onConflict((oc) => oc.columns(["family_id", "person_id"]).doNothing())
        .execute();
      return;
    }
    // вместе с отметками на записях, склеенных с этой: иначе «показать» ничего бы не меняло
    const rows = await this.db.selectFrom("rod_hidden").select("person_id").where("family_id", "=", familyId).execute();
    const head = await headsOf(this.db, [familyId]);
    const ids = rows.map((r) => r.person_id).filter((id) => head(id) === head(personId));
    if (ids.length) await this.db.deleteFrom("rod_hidden").where("family_id", "=", familyId).where("person_id", "in", ids).execute();
  }

  async setDeceased(familyId: string, personId: string, deceased: boolean): Promise<void> {
    await this.db.updateTable("family_entities").set({ deceased }).where("id", "=", personId).where("family_id", "=", familyId).where("kind", "=", "person").execute();
  }

  async deceased(familyIds: readonly string[]): Promise<Set<string>> {
    if (!familyIds.length) return new Set();
    const rows = await this.db.selectFrom("family_entities").select(["id", "same_as"]).where("family_id", "in", [...familyIds]).where("deceased", "=", true).execute();
    return new Set(rows.map((r) => r.same_as ?? r.id));
  }

  async addConsent(c: NewConsent): Promise<void> {
    await this.db.insertInto("rod_consents").values(c).execute();
  }

  async revokeConsent(familyId: string, kind: RodConsent["kind"], personId: string | null, at: string): Promise<void> {
    await this.db
      .updateTable("rod_consents")
      .set({ revoked_at: at })
      .where("family_id", "=", familyId)
      .where("kind", "=", kind)
      .where("person_id", personId === null ? "is" : "=", personId)
      .where("revoked_at", "is", null)
      .execute();
  }

  async consents(familyIds: readonly string[]): Promise<RodConsent[]> {
    if (!familyIds.length) return [];
    const rows = await this.db
      .selectFrom("rod_consents")
      .select(CONSENT)
      .where("family_id", "in", [...familyIds])
      .where("revoked_at", "is", null)
      .orderBy("created_at", "desc")
      .orderBy("id")
      .execute();
    return rows.map((r) => ({ ...r, created_at: iso(r.created_at) }) as RodConsent);
  }

  async awayRods(familyId: string): Promise<RodAwayInfo[]> {
    const rows = await this.db.selectFrom("rod_away").select(["home_region", "rods", "since"]).where("family_id", "=", familyId).orderBy("since").execute();
    return rows.map((r) => ({ region: r.home_region, rods: r.rods, since: iso(r.since) }));
  }

  async events(familyId: string, limit: number): Promise<RodEvent[]> {
    const rows = await this.db.selectFrom("rod_events").select(EVENT).where("family_id", "=", familyId).orderBy("created_at", "desc").orderBy("id").limit(limit).execute();
    return rows.map((r) => ({ ...r, created_at: iso(r.created_at), notified_at: iso(r.notified_at) }) as RodEvent);
  }
}

async function apply(tx: Tx, op: RodOp, hashes?: ReadonlyMap<string, string>): Promise<void> {
  const at = new Date().toISOString();
  switch (op.op) {
    case "rod.add":
      await tx.insertInto("rods").values({ id: op.rod }).execute();
      return;
    case "member.put": {
      const { rod_id, family_id, ...set } = op.member;
      await tx
        .insertInto("rod_members")
        .values({ ...op.member, updated_at: at })
        .onConflict((oc) => oc.columns(["rod_id", "family_id"]).doUpdateSet({ ...set, updated_at: at }))
        .execute();
      return;
    }
    case "member.drop":
      await tx.deleteFrom("rod_members").where("rod_id", "=", op.rod).where("family_id", "=", op.family).execute();
      return;
    case "link.put": {
      const { id, created_at: _created, ...set } = op.link;
      await tx
        .insertInto("rod_links")
        .values({ ...op.link, updated_at: at })
        .onConflict((oc) => oc.column("id").doUpdateSet({ ...set, updated_at: at }))
        .execute();
      return;
    }
    case "link.drop":
      await tx.deleteFrom("rod_links").where("id", "=", op.id).execute();
      return;
    case "claim.put":
      await tx
        .insertInto("rod_kin_claims")
        .values(op.claim)
        .onConflict((oc) => oc.column("id").doUpdateSet({ rod_id: op.claim.rod_id, kin: op.claim.kin }))
        .execute();
      return;
    case "claim.drop":
      await tx.deleteFrom("rod_kin_claims").where("id", "=", op.id).execute();
      return;
    case "hint.drop":
      await tx.deleteFrom("rod_hints").where("id", "=", op.id).where("state", "=", "pending").execute();
      return;
    case "hint.move":
      await tx.updateTable("rod_hints").set({ rod_id: op.rod }).where("id", "=", op.id).execute();
      return;
    case "invite.put": {
      const token_hash = hashes?.get(op.invite.id);
      if (token_hash) {
        await tx.insertInto("rod_invites").values({ ...op.invite, token_hash }).execute();
        return;
      }
      const { rod_id, revoked_at, used_at, used_by } = op.invite;
      await tx.updateTable("rod_invites").set({ rod_id, revoked_at, used_at, used_by }).where("id", "=", op.invite.id).execute();
      return;
    }
    case "exclusion.put": {
      const { account_id: id, by_family, created_at } = op.exclusion;
      // книга в отъезде (Р5е): её владельца в этой базе уже может не быть — тогда пометка только по книге
      const account_id = id && (await tx.selectFrom("accounts").select("id").where("id", "=", id).executeTakeFirst()) ? id : null;
      await tx
        .insertInto("rod_exclusions")
        .values({ ...op.exclusion, account_id })
        .onConflict((oc) => oc.columns(["rod_id", "family_id"]).doUpdateSet({ account_id, by_family, created_at }))
        .execute();
      return;
    }
    case "exclusion.drop":
      await tx.deleteFrom("rod_exclusions").where("rod_id", "=", op.rod).where("family_id", "=", op.family).execute();
      return;
    case "discounts.copy": {
      const rows = await tx.selectFrom("rod_discounts").select(["family_id", "order_id", "created_at", "sponsor_family", "sponsor_account", "account_id", "held_until"]).where("rod_id", "=", op.from).execute();
      if (rows.length) await tx.insertInto("rod_discounts").values(rows.map((r) => ({ ...r, rod_id: op.to }))).execute();
      return;
    }
    case "away.told":
      return; // отмечено в отложенных строках (away.ts)
    case "event":
      // «о ком» могла уехать и уйти из этой базы (Р5е): тогда событие без неё
      await tx
        .insertInto("rod_events")
        .values((eb) => ({
          type: op.type,
          rod_id: op.rod,
          family_id: op.family,
          about_family: op.about === null ? null : eb.selectFrom("families").select("families.id").where("families.id", "=", op.about),
          people: op.people,
        }))
        .execute();
      return;
  }
}
