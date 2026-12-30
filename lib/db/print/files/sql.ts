// П5 (docs/v3/PRINT.md §8): файлы для типографии на Kysely. Одновременно собирается один файл вида и языка — держит print_files_active_idx.
import type { PrintKind } from "@/lib/print/types";
import { json, withTx, type DbOrTx } from "../../sql/core";
import { asFile, builtColumns, keepAfter, REPLACED, sameSpec, type BuiltFile, type FileAsk, type PrintFileStore } from "./row";

const ACTIVE = ["queued", "building"];

export class SqlPrintFiles implements PrintFileStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async take(ask: FileAsk, now: Date = new Date()) {
    return withTx(this.db, async (tx) => {
      const mine = () => tx.selectFrom("print_files").selectAll().where("family_id", "=", ask.familyId).where("kind", "=", ask.kind).where("lang", "=", ask.lang);
      const active = () => mine().where("status", "in", ACTIVE).executeTakeFirst();
      const ready = await mine().where("status", "=", "ready").where("book_hash", "=", ask.bookHash).orderBy("created_at", "desc").execute();
      const same = ready.map(asFile).find((f) => sameSpec(f.spec, ask.spec));
      if (same) return { row: same, created: false };
      const busy = await active();
      if (busy) {
        // ещё не начат — пусть соберётся сразу по новой книге и новым требованиям
        const moved = await tx
          .updateTable("print_files")
          .set({ book_hash: ask.bookHash, spec: json(ask.spec) })
          .where("id", "=", busy.id)
          .where("status", "=", "queued")
          .returningAll()
          .executeTakeFirst();
        return { row: asFile(moved ?? busy), created: false };
      }
      const made = await tx
        .insertInto("print_files")
        .values({ family_id: ask.familyId, kind: ask.kind, lang: ask.lang, book_hash: ask.bookHash, spec: json(ask.spec), created_at: now.toISOString() })
        .onConflict((oc) => oc.doNothing())
        .returningAll()
        .executeTakeFirst();
      if (made) return { row: asFile(made), created: true };
      const other = await active(); // два нажатия сразу: строку поставил сосед
      if (!other) throw new Error("print_files: строка не встала");
      return { row: asFile(other), created: false };
    });
  }

  async get(id: string) {
    const r = await this.db.selectFrom("print_files").selectAll().where("id", "=", id).executeTakeFirst();
    return r ? asFile(r) : null;
  }

  async list(familyId: string, kind: PrintKind) {
    const rows = await this.db
      .selectFrom("print_files")
      .selectAll()
      .where("family_id", "=", familyId)
      .where("kind", "=", kind)
      .where((eb) => eb.or([eb("error", "is", null), eb("error", "!=", REPLACED)]))
      .orderBy("created_at", "desc")
      .limit(20)
      .execute();
    return rows.map(asFile);
  }

  async start(id: string) {
    const r = await this.db
      .updateTable("print_files")
      .set((eb) => ({ status: "building", attempts: eb("attempts", "+", 1) }))
      .where("id", "=", id)
      .where("status", "in", ACTIVE)
      .returningAll()
      .executeTakeFirst();
    return r ? asFile(r) : null;
  }

  async finish(id: string, built: BuiltFile, now: Date = new Date()) {
    const r = await this.db.updateTable("print_files").set(builtColumns(built, now.toISOString())).where("id", "=", id).where("status", "=", "building").returning("id").executeTakeFirst();
    return Boolean(r);
  }

  async fail(id: string, error: string) {
    const r = await this.db.updateTable("print_files").set({ status: "failed", error: error.slice(0, 200) }).where("id", "=", id).where("status", "in", ACTIVE).returning("id").executeTakeFirst();
    return Boolean(r);
  }

  async confirm(familyId: string, id: string, by: string, now: Date = new Date()) {
    await this.db
      .updateTable("print_files")
      .set({ confirmed_at: now.toISOString(), confirmed_by: by.slice(0, 80) })
      .where("id", "=", id)
      .where("family_id", "=", familyId)
      .where("status", "=", "ready")
      .where("confirmed_at", "is", null)
      .execute();
    const r = await this.db.selectFrom("print_files").select("id").where("id", "=", id).where("family_id", "=", familyId).where("status", "=", "ready").where("confirmed_at", "is not", null).executeTakeFirst();
    return Boolean(r);
  }

  async replace(newId: string, now: Date = new Date()) {
    const recent = keepAfter(now);
    return withTx(this.db, async (tx) => {
      const fresh = await tx.selectFrom("print_files").select(["family_id", "kind", "created_at"]).where("id", "=", newId).executeTakeFirst();
      if (!fresh) return [];
      const old = await tx
        .selectFrom("print_files")
        .select(["id", "block_path", "cover_path"])
        .where("family_id", "=", fresh.family_id)
        .where("kind", "=", fresh.kind)
        .where("status", "=", "ready")
        .where("id", "!=", newId)
        .where("created_at", "<=", fresh.created_at)
        .where("used_at", "is", null)
        .where((eb) => eb.or([eb("confirmed_at", "is", null), eb("confirmed_at", "<", recent)]))
        .where((eb) => eb.not(eb.exists(eb.selectFrom("print_orders").select("print_orders.id").whereRef("print_orders.file_id", "=", "print_files.id"))))
        .where((eb) => eb.not(eb.exists(eb.selectFrom("print_quotes").select("print_quotes.id").whereRef("print_quotes.file_id", "=", "print_files.id").where("print_quotes.expires_at", ">", recent))))
        .forUpdate()
        .execute();
      if (!old.length) return [];
      await tx
        .updateTable("print_files")
        .set({ status: "failed", error: REPLACED, block_path: null, cover_path: null })
        .where("id", "in", old.map((f) => f.id))
        .execute();
      return old.flatMap((f) => [f.block_path, f.cover_path]).filter((p): p is string => p !== null);
    });
  }

  async inOrder(id: string) {
    const r = await this.db.selectFrom("print_orders").select("number").where("file_id", "=", id).orderBy("created_at", "desc").limit(1).executeTakeFirst();
    return r ? Number(r.number) : null;
  }
}
