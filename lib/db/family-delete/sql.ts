// S2d: строки удаления семьи на Kysely (область cabinet) — для задания families.deletion_due. Тот же контракт, что у
// PostgREST-реализации в scripts/delete-families.ts. Узкие select: тексты и содержимое кэша не читаются.
import { SqlKeyStore } from "../keys/sql";
import { centersOn } from "@/lib/centers/on";
import { bookOfDeleted } from "../centers/sql";
import { jsonPathText, withTx, type DbOrTx } from "../sql/core";
import type { FamilyDeleteRows } from "./core";
import { PROTECTED_IDS } from "./plan";

const chunks = <T>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

/** Кто уничтожает ключ семьи: сервис ключей процесса (заодно чистит свой кэш) или сам keystore. */
export interface KeyDestroyer {
  destroy(familyId: string): Promise<number>;
}

export class SqlFamilyDeleteRows implements FamilyDeleteRows {
  /** keys — сервис ключей (FamilyKeys); не задан — keystore в этой же базе (роль keystore_app). */
  constructor(
    private db: DbOrTx,
    private keys?: KeyDestroyer | null,
  ) {}

  destroyFamilyKeys(familyId: string) {
    return (this.keys ?? new SqlKeyStore(this.db)).destroy(familyId);
  }

  stories(familyId: string) {
    return this.db.selectFrom("stories").select(["id", "audio_url"]).where("family_id", "=", familyId).execute();
  }

  async otherPaths(familyId: string) {
    const [st, books] = await Promise.all([
      this.db.selectFrom("storytellers").select(["photo_url", "consent_audio_url"]).where("family_id", "=", familyId).execute(),
      this.db.selectFrom("books").select(["pdf_url"]).where("family_id", "=", familyId).execute(),
    ]);
    return [...st.flatMap((s) => [s.photo_url, s.consent_audio_url]), ...books.map((b) => b.pdf_url)];
  }

  async voiceClips(familyId: string) {
    const rows = await this.db.selectFrom("voice_clips").select(["hash", "path", "orig_path", "public"]).where("family_id", "=", familyId).execute();
    return rows.map((r) => ({ hash: r.hash, path: r.path, orig_path: r.orig_path, public: r.public }));
  }

  cacheRefs(familyId: string) {
    return this.db
      .selectFrom("ai_cache")
      .select([jsonPathText("output", ["_file", "bucket"]).as("bucket"), jsonPathText("output", ["_file", "path"]).as("path")])
      .where("family_id", "=", familyId)
      .execute();
  }

  async deleteVoiceClips(familyId: string) {
    await this.db.deleteFrom("voice_clips").where("family_id", "=", familyId).execute();
  }

  async deleteAiCache(familyId: string) {
    await this.db.deleteFrom("ai_cache").where("family_id", "=", familyId).execute();
  }

  async detachAiUsage(familyId: string, storyIds: string[]) {
    await this.db.updateTable("ai_usage").set({ family_id: null }).where("family_id", "=", familyId).execute();
    for (const part of chunks(storyIds, 500)) await this.db.updateTable("ai_usage").set({ story_id: null }).where("story_id", "in", part).execute();
  }

  /**
   * Заказы остаются (Р16), связь с аккаунтом — нет. S3d (#1014): заявка на возврат (время и код причины — не ПД) остаётся,
   * иначе деньги семьи, удалившей книгу, некому вернуть; админка показывает её без семьи — по № заказа и сумме.
   */
  async anonymizeOrders(familyId: string) {
    await this.db.updateTable("orders").set({ account_id: null }).where("family_id", "=", familyId).execute();
  }

  async deleteFamily(familyId: string, includeDemo: boolean) {
    return withTx(this.db, async (tx) => {
      const detach = centersOn() ? await bookOfDeleted(tx, familyId) : null; // Ц1: центру остаётся «Книга № N» без книги
      const n = await this.removeFamily(tx, familyId, includeDemo);
      if (n) await detach?.();
      return n;
    });
  }

  private async removeFamily(tx: DbOrTx, familyId: string, includeDemo: boolean) {
    let q = tx.deleteFrom("families").where("id", "=", familyId).where("id", "not in", [...PROTECTED_IDS]);
    if (!includeDemo) q = q.where("is_demo", "=", false);
    const r = await q.executeTakeFirst();
    return Number(r.numDeletedRows);
  }
}
