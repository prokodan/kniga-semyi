// Х1 (#1570, флаг audiobook_v1): замки и номер ссылки родных аудиокниги на Kysely (таблицы audiobook_locks, audiobook_shares).
// Контракт — lib/audiobook/aux.ts; контрактный тест — ./aux.test.ts (PGlite). Замок — одним insert … on conflict do update
// where until < now: два запроса одновременно не возьмут его оба.
import type { AudiobookLocks, AudiobookShares } from "@/lib/audiobook/aux";
import { now as sqlNow, type DbOrTx } from "@/lib/db/sql/core";

export class SqlAudiobookLocks implements AudiobookLocks {
  constructor(private db: DbOrTx) {}

  async lock(key: string, ttlMs: number, now: Date) {
    const until = new Date(now.getTime() + ttlMs).toISOString();
    const r = await this.db
      .insertInto("audiobook_locks")
      .values({ key, until })
      .onConflict((oc) => oc.column("key").doUpdateSet({ until }).where("audiobook_locks.until", "<", now.toISOString()))
      .returning("key")
      .executeTakeFirst();
    return Boolean(r);
  }

  async unlock(key: string) {
    await this.db.deleteFrom("audiobook_locks").where("key", "=", key).execute();
  }
}

export class SqlAudiobookShares implements AudiobookShares {
  constructor(private db: DbOrTx) {}

  async rev(familyId: string) {
    const r = await this.db.selectFrom("audiobook_shares").select("rev").where("family_id", "=", familyId).executeTakeFirst();
    return r ? Number(r.rev) : 0;
  }

  async bump(familyId: string) {
    const r = await this.db
      .insertInto("audiobook_shares")
      .values({ family_id: familyId, rev: 1 })
      .onConflict((oc) => oc.column("family_id").doUpdateSet((eb) => ({ rev: eb("audiobook_shares.rev", "+", 1), updated_at: sqlNow() })))
      .returning("rev")
      .executeTakeFirstOrThrow();
    return Number(r.rev);
  }

  async remove(familyId: string) {
    await this.db.deleteFrom("audiobook_shares").where("family_id", "=", familyId).execute();
  }
}
