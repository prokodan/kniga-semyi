// В2b (#1485, флаг book_editions): хранилище «Голосов семьи» на Kysely (область voices, docs/REPOSITORY.md). Контракт —
// VoiceStore (lib/voices/store.ts), один контрактный тест с памятью — ./store.test.ts (PGlite). Лимит голосов — одна транзакция
// под замком семьи (advisory xact lock): посчитать голоса (без упавших) → вставить, если меньше лимита.
import type { VoiceRow } from "@/lib/voices/core";
import type { NewVoice, VoiceLinkRow, VoiceStore } from "@/lib/voices/store";
import { withTx, xactLock, type DbOrTx } from "@/lib/db/sql/core";

const iso = (t: string | Date | null | undefined): string | null => (t ? new Date(t).toISOString() : null);

const asLink = (r: Record<string, unknown>): VoiceLinkRow => ({
  id: String(r.id),
  family_id: String(r.family_id),
  token_hash: String(r.token_hash),
  created_at: iso(r.created_at as string)!,
  revoked_at: iso(r.revoked_at as string | null),
});

const asVoice = (r: Record<string, unknown>): VoiceRow =>
  ({
    ...(r as unknown as VoiceRow),
    duration_sec: Number(r.duration_sec),
    attempts: Number(r.attempts),
    consent_at: iso(r.consent_at as string)!,
    created_at: iso(r.created_at as string)!,
    updated_at: iso(r.updated_at as string)!,
  }) as VoiceRow;

export class SqlVoiceStore implements VoiceStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async activeLink(familyId: string) {
    const r = await this.db.selectFrom("voice_links").selectAll().where("family_id", "=", familyId).where("revoked_at", "is", null).orderBy("created_at", "desc").executeTakeFirst();
    return r ? asLink(r) : null;
  }

  async insertLink(familyId: string, id: string, tokenHash: string) {
    const r = await this.db.insertInto("voice_links").values({ id, family_id: familyId, token_hash: tokenHash }).returningAll().executeTakeFirstOrThrow();
    return asLink(r);
  }

  async revokeLinks(familyId: string) {
    const res = await this.db.updateTable("voice_links").set({ revoked_at: new Date().toISOString() }).where("family_id", "=", familyId).where("revoked_at", "is", null).executeTakeFirst();
    return Number(res.numUpdatedRows ?? 0);
  }

  async linkByHash(tokenHash: string) {
    const r = await this.db.selectFrom("voice_links").selectAll().where("token_hash", "=", tokenHash).where("revoked_at", "is", null).executeTakeFirst();
    return r ? asLink(r) : null;
  }

  async list(familyId: string) {
    const rows = await this.db.selectFrom("family_voices").selectAll().where("family_id", "=", familyId).orderBy("created_at", "asc").orderBy("id", "asc").execute();
    return rows.map(asVoice);
  }

  async get(familyId: string, id: string) {
    const r = await this.db.selectFrom("family_voices").selectAll().where("family_id", "=", familyId).where("id", "=", id).executeTakeFirst();
    return r ? asVoice(r) : null;
  }

  async insertWithin(v: NewVoice, max: number) {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, `family_voices:${v.family_id}`);
      const same = v.id ? await tx.selectFrom("family_voices").selectAll().where("family_id", "=", v.family_id).where("id", "=", v.id).executeTakeFirst() : null;
      if (same) return asVoice(same);
      const c = await tx.selectFrom("family_voices").select((eb) => eb.fn.countAll<number>().as("n")).where("family_id", "=", v.family_id).where("status", "<>", "failed").executeTakeFirstOrThrow();
      if (Number(c.n) >= max) return null;
      const r = await tx.insertInto("family_voices").values(v).returningAll().executeTakeFirstOrThrow();
      return asVoice(r);
    });
  }

  async update(familyId: string, id: string, patch: Partial<Pick<VoiceRow, "status" | "lang" | "attempts" | "error" | "consent_version">>) {
    await this.db
      .updateTable("family_voices")
      .set({ ...patch, updated_at: new Date().toISOString() })
      .where("family_id", "=", familyId)
      .where("id", "=", id)
      .execute();
  }

  async claim(familyId: string, id: string, staleMs: number, now = new Date()) {
    const stale = new Date(now.getTime() - staleMs).toISOString();
    const res = await this.db
      .updateTable("family_voices")
      .set((eb) => ({ status: "processing", attempts: eb("attempts", "+", 1), updated_at: now.toISOString() }))
      .where("family_id", "=", familyId)
      .where("id", "=", id)
      .where((eb) => eb.or([eb("status", "in", ["uploaded", "failed"]), eb.and([eb("status", "=", "processing"), eb("updated_at", "<", stale)])]))
      .executeTakeFirst();
    return Number(res.numUpdatedRows ?? 0) > 0;
  }

  async delete(familyId: string, id: string) {
    const res = await this.db.deleteFrom("family_voices").where("family_id", "=", familyId).where("id", "=", id).executeTakeFirst();
    return Number(res.numDeletedRows ?? 0) > 0;
  }
}
