import "server-only";
// #1819: где центр, который из этого региона уезжает или уехал (строка orgs закрыта, а даты закрытия нет — lib/db/sql/move-center.ts).
// Нужен прежнему адресу: центра здесь уже нет, но его ссылки, приглашения и планшеты приходят сюда. Памяти нет: переезд — только в базе.
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { withTx, type DbOrTx } from "../sql/core";

export interface AwayCenter {
  orgId: string;
  /** Где центр теперь; регион этой базы — переезд ещё идёт */
  region: string;
}

const away = (db: DbOrTx) => db.selectFrom("orgs").where("orgs.status", "=", "closed").where("orgs.closed_at", "is", null);
const db = () => sqlFor("centers", familyRegion());

export async function awayCenter(orgId: string): Promise<AwayCenter | null> {
  const r = await (db() && away(db()!).select(["orgs.id", "orgs.data_region"]).where("orgs.id", "=", orgId).executeTakeFirst());
  return r ? { orgId: r.id, region: r.data_region } : null;
}

/** Откуда пришли: ссылка подарка или общины, «забрать книгу», приглашение, планшет. */
export type AwayDoor = "org_links" | "org_handovers" | "org_invites" | "org_tablets";

/** Чей это вход, если его центр уехал. id — строка входа. */
export async function awayByHash(door: AwayDoor, hash: string): Promise<(AwayCenter & { id: string }) | null> {
  const q = db();
  if (!q) return null;
  const rows = {
    org_links: () => away(q).innerJoin("org_links as d", "d.org_id", "orgs.id").where("d.token_hmac", "=", hash).where("d.revoked_at", "is", null).select(["orgs.id", "orgs.data_region", "d.id as door"]).executeTakeFirst(),
    org_handovers: () => away(q).innerJoin("org_handovers as d", "d.org_id", "orgs.id").where("d.token_hmac", "=", hash).select(["orgs.id", "orgs.data_region", "d.id as door"]).executeTakeFirst(),
    org_invites: () => away(q).innerJoin("org_invites as d", "d.org_id", "orgs.id").where("d.token_hmac", "=", hash).where("d.revoked_at", "is", null).select(["orgs.id", "orgs.data_region", "d.id as door"]).executeTakeFirst(),
    org_tablets: () => away(q).innerJoin("org_tablets as d", "d.org_id", "orgs.id").where("d.token_hash", "=", hash).where("d.revoked_at", "is", null).select(["orgs.id", "orgs.data_region", "d.id as door"]).executeTakeFirst(),
  };
  const r = await rows[door]();
  return r ? { orgId: r.id, region: r.data_region, id: r.door } : null;
}

/** Регион центра, из которого человек не ушёл, а центр уехал. */
export async function awayOfMember(accountId: string): Promise<AwayCenter | null> {
  const q = db();
  const r = await (q &&
    away(q).innerJoin("org_members as m", "m.org_id", "orgs.id").where("m.account_id", "=", accountId).where("m.removed_at", "is", null).select(["orgs.id", "orgs.data_region"]).orderBy("orgs.id").executeTakeFirst());
  return r ? { orgId: r.id, region: r.data_region } : null;
}

/**
 * Планшет приехал со своим центром: у его строки здесь прежний секрет (хэш was). Меняет его на новый, один раз; повтор с тем же билетом отвечает
 * так же. null — планшет отключён, центр не работает или секрет уже другой.
 */
export async function adoptTablet(tabletId: string, was: string, next: string): Promise<{ orgId: string } | null> {
  const q = db();
  if (!q) return null;
  return withTx(q, async (tx) => {
    const t = await tx
      .selectFrom("org_tablets")
      .innerJoin("orgs", "orgs.id", "org_tablets.org_id")
      .select(["orgs.id", "org_tablets.token_hash"])
      .where("org_tablets.id", "=", tabletId)
      .where("org_tablets.token_hash", "in", [was, next])
      .where("org_tablets.revoked_at", "is", null)
      .where("orgs.status", "in", ["active", "leaving"])
      .forUpdate()
      .executeTakeFirst();
    if (!t) return null;
    if (t.token_hash === was) await tx.updateTable("org_tablets").set({ token_hash: next }).where("id", "=", tabletId).execute();
    return { orgId: t.id };
  });
}
