// Ф1 (#2166): фото у глав на Kysely (область bookPhotos, docs/REPOSITORY.md). Всё, что решает «какое фото печатается» и «есть ли место», —
// одной транзакцией под замком книги: два телефона сразу не поставят два печатных фото и не обойдут предел.
import type { Activated, BookPhotoStore, NewBookPhoto, PhotoPatch } from "@/lib/photos/store";
import { json, withTx, xactLock, type DbOrTx, type Tx } from "../sql/core";
import { addedAt, asPhoto } from "./row";

export class SqlBookPhotos implements BookPhotoStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  private locked<T>(familyId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, `book_photos:${familyId}`);
      return fn(tx);
    });
  }
  private live(db: DbOrTx, familyId: string) {
    return db.selectFrom("book_photos").selectAll().where("family_id", "=", familyId).where("removed_at", "is", null);
  }
  private async taken(tx: DbOrTx, familyId: string, slot: string, but: string): Promise<boolean> {
    return Boolean(await this.live(tx, familyId).where("slot", "=", slot).where("in_print", "=", true).where("id", "<>", but).executeTakeFirst());
  }
  private update(db: DbOrTx, familyId: string, id: string) {
    return db.updateTable("book_photos").where("family_id", "=", familyId).where("id", "=", id);
  }

  async list(familyId: string) {
    return (await this.live(this.db, familyId).orderBy("created_at").orderBy("id").execute()).map(asPhoto);
  }
  async get(familyId: string, id: string) {
    const r = await this.live(this.db, familyId).where("id", "=", id).executeTakeFirst();
    return r ? asPhoto(r) : null;
  }
  async bySha(familyId: string, sha256: string) {
    const r = await this.live(this.db, familyId).where("sha256", "=", sha256).executeTakeFirst();
    return r ? asPhoto(r) : null;
  }
  async begin({ captions, ...p }: NewBookPhoto) {
    await this.db
      .insertInto("book_photos")
      .values({ ...p, captions: json(captions ?? {}), in_print: false, removed_at: new Date().toISOString() })
      .execute();
  }
  async activate(familyId: string, id: string, o: { perSlot: number }): Promise<Activated> {
    return this.locked(familyId, async (tx) => {
      const r = await tx.selectFrom("book_photos").selectAll().where("family_id", "=", familyId).where("id", "=", id).executeTakeFirst();
      if (!r) return { ok: false, code: "gone" };
      if (!r.removed_at) return { ok: true, photo: asPhoto(r), same: false };
      const same = await this.live(tx, familyId).where("sha256", "=", r.sha256).executeTakeFirst();
      if (same) return { ok: true, photo: asPhoto(same), same: true };
      if (r.slot && !r.story_id) {
        const rows = await this.live(tx, familyId).where("slot", "=", r.slot).where("story_id", "is", null).execute();
        if (rows.length >= o.perSlot) return { ok: false, code: "full" };
      }
      const inPrint = r.slot !== null && !(await this.taken(tx, familyId, r.slot, id));
      const at = addedAt((await this.live(tx, familyId).orderBy("created_at", "desc").limit(1).execute()).map(asPhoto));
      const row = await this.update(tx, familyId, id).set({ in_print: inPrint, removed_at: null, created_at: at, updated_at: at }).returningAll().executeTakeFirstOrThrow();
      return { ok: true, photo: asPhoto(row), same: false };
    });
  }
  async print(familyId: string, id: string) {
    return this.locked(familyId, async (tx) => {
      const r = await this.live(tx, familyId).where("id", "=", id).executeTakeFirst();
      if (!r?.slot) return false;
      const at = new Date().toISOString();
      // сначала освободить место: печатное фото у главы одно (индекс book_photos_slot_idx)
      await tx
        .updateTable("book_photos")
        .set({ in_print: false, updated_at: at })
        .where("family_id", "=", familyId)
        .where("slot", "=", r.slot)
        .where("in_print", "=", true)
        .where("removed_at", "is", null)
        .where("id", "<>", id)
        .execute();
      await this.update(tx, familyId, id).set({ in_print: true, updated_at: at }).execute();
      return true;
    });
  }
  async place(familyId: string, id: string, slot: string | null, print: "fill" | "keep") {
    return this.locked(familyId, async (tx) => {
      const r = await this.live(tx, familyId).where("id", "=", id).executeTakeFirst();
      if (!r) return null;
      const inPrint = slot !== null && (print === "fill" || r.in_print) && !(await this.taken(tx, familyId, slot, id));
      const row = await this.update(tx, familyId, id).set({ slot, in_print: inPrint, updated_at: new Date().toISOString() }).returningAll().executeTakeFirstOrThrow();
      return asPhoto(row);
    });
  }
  async patch(familyId: string, id: string, { captions, ...p }: PhotoPatch) {
    const r = await this.update(this.db, familyId, id)
      .where("removed_at", "is", null)
      .set({ ...p, ...(captions ? { captions: json(captions) } : {}), updated_at: new Date().toISOString() })
      .returningAll()
      .executeTakeFirst();
    return r ? asPhoto(r) : null;
  }
  async remove(familyId: string, id: string) {
    const at = new Date().toISOString();
    const r = await this.update(this.db, familyId, id)
      .where("removed_at", "is", null)
      .set({ in_print: false, caption: null, caption_lang: null, captions: json({}), removed_at: at, updated_at: at })
      .returningAll()
      .executeTakeFirst();
    return r ? asPhoto(r) : null;
  }
  async removed(before: Date, limit: number) {
    return this.db
      .selectFrom("book_photos")
      .select(["id", "family_id", "screen_path", "print_path"])
      .where("removed_at", "<", before.toISOString())
      .orderBy("removed_at")
      .limit(limit)
      .execute();
  }
  async purge(familyId: string, id: string) {
    await this.db.deleteFrom("book_photos").where("family_id", "=", familyId).where("id", "=", id).where("removed_at", "is not", null).execute();
  }
}
