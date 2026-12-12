// А4-1: keystore на Kysely — таблица keystore.family_keys (миграция 20261211120000_keystore.sql). Схема keystore не в
// типах public (lib/db/sql/schema.ts генерируется только по public) — здесь свой узкий тип таблицы.
// А4-2 (#1020): каждая операция — в транзакции под ролью keystore_app (миграция 20261211130000_keystore_role, nologin):
// только эта таблица, select / insert / update / delete. service_role к keystore без прав, как и было.
import type { Kysely } from "kysely";
import { asRole, type DbOrTx, type Tx } from "../sql/core";
import type { KeyRow, KeyStore, KeyVersionInfo, RotatingFamily } from "./index";

interface FamilyKeysTable {
  family_id: string;
  key_version: number;
  wrapped_dek: Uint8Array;
  kek_id: string;
  created_at?: string;
}

interface KeystoreDb {
  "keystore.family_keys": FamilyKeysTable;
}

const T = "keystore.family_keys" as const;

/** bytea: pg отдаёт Buffer, PGlite — Uint8Array; на всякий случай и текст «\x…». */
function bytes(v: unknown): Uint8Array {
  if (v instanceof Uint8Array) return new Uint8Array(v);
  if (typeof v === "string" && v.startsWith("\\x")) return new Uint8Array(Buffer.from(v.slice(2), "hex"));
  throw new Error("keystore: обёртка ключа не bytea");
}

const toRow = (r: { family_id: string; key_version: number; wrapped_dek: unknown; kek_id: string }): KeyRow => ({
  familyId: r.family_id,
  keyVersion: Number(r.key_version),
  wrappedDek: bytes(r.wrapped_dek),
  kekId: r.kek_id,
});

const COLS = ["family_id", "key_version", "wrapped_dek", "kek_id"] as const;

/** timestamptz: pg отдаёт Date или строку (по парсерам) — в миллисекунды. */
function ms(v: unknown): number | null {
  if (v instanceof Date) return v.getTime();
  if (typeof v === "string" || typeof v === "number") {
    const t = new Date(v).getTime();
    return Number.isFinite(t) ? t : null;
  }
  return null;
}

export class SqlKeyStore implements KeyStore {
  constructor(private readonly base: DbOrTx) {}

  /** Операция под ролью keystore_app (своя транзакция; роль снимается на commit). */
  private run<T>(fn: (db: Kysely<KeystoreDb>) => Promise<T>): Promise<T> {
    return asRole(this.base, "keystore_app", (tx: Tx) => fn(tx as unknown as Kysely<KeystoreDb>));
  }

  current(familyId: string) {
    return this.run((db) => this.currentIn(db, familyId));
  }

  private async currentIn(db: Kysely<KeystoreDb>, familyId: string) {
    const r = await db
      .selectFrom(T)
      .select(["family_id", "key_version", "wrapped_dek", "kek_id"])
      .where("family_id", "=", familyId)
      .orderBy("key_version", "desc")
      .limit(1)
      .executeTakeFirst();
    return r ? toRow(r) : null;
  }

  version(familyId: string, keyVersion: number) {
    return this.run((db) => this.versionIn(db, familyId, keyVersion));
  }

  private async versionIn(db: Kysely<KeystoreDb>, familyId: string, keyVersion: number) {
    const r = await db.selectFrom(T).select(COLS).where("family_id", "=", familyId).where("key_version", "=", keyVersion).executeTakeFirst();
    return r ? toRow(r) : null;
  }

  insert(row: KeyRow) {
    return this.run(async (db) => {
      await db
        .insertInto(T)
        .values({ family_id: row.familyId, key_version: row.keyVersion, wrapped_dek: Buffer.from(row.wrappedDek), kek_id: row.kekId })
        .onConflict((oc) => oc.columns(["family_id", "key_version"]).doNothing())
        .execute();
      const won = await this.versionIn(db, row.familyId, row.keyVersion);
      if (!won) throw new Error("keystore: ключ не записался");
      return won;
    });
  }

  destroy(familyId: string) {
    return this.run(async (db) => {
      const r = await db.deleteFrom(T).where("family_id", "=", familyId).executeTakeFirst();
      return Number(r.numDeletedRows ?? 0);
    });
  }

  kekCounts() {
    return this.run(async (db) => {
      const rows = await db.selectFrom(T).select(["kek_id"]).select((eb) => eb.fn.countAll<string>().as("n")).groupBy("kek_id").execute();
      return Object.fromEntries(rows.map((r) => [r.kek_id, Number(r.n)]));
    });
  }

  notWrappedBy(kekId: string, after: { familyId: string; keyVersion: number } | null, limit: number) {
    return this.run(async (db) => {
      let q = db.selectFrom(T).select(COLS).where("kek_id", "<>", kekId);
      if (after) {
        q = q.where((eb) =>
          eb.or([eb("family_id", ">", after.familyId), eb.and([eb("family_id", "=", after.familyId), eb("key_version", ">", after.keyVersion)])]),
        );
      }
      const rows = await q.orderBy("family_id").orderBy("key_version").limit(limit).execute();
      return rows.map(toRow);
    });
  }

  // ── А4-3 (#1045): ротация DEK ──

  versions(familyId: string): Promise<KeyVersionInfo[]> {
    return this.run(async (db) => {
      const rows = await db.selectFrom(T).select(["key_version", "kek_id", "created_at"]).where("family_id", "=", familyId).orderBy("key_version").execute();
      return rows.map((r) => ({ keyVersion: Number(r.key_version), kekId: r.kek_id, createdAt: ms(r.created_at) }));
    });
  }

  deleteBelow(familyId: string, keyVersion: number) {
    return this.run(async (db) => {
      const r = await db.deleteFrom(T).where("family_id", "=", familyId).where("key_version", "<", keyVersion).executeTakeFirst();
      return Number(r.numDeletedRows ?? 0);
    });
  }

  rotating(after: string | null, limit: number): Promise<RotatingFamily[]> {
    return this.run(async (db) => {
      let q = db
        .selectFrom(T)
        .select(["family_id"])
        .select((eb) => [eb.fn.countAll<string>().as("n"), eb.fn.max("key_version").as("cur")])
        .groupBy("family_id")
        .having((eb) => eb.fn.countAll(), ">", 1);
      if (after) q = q.where("family_id", ">", after);
      const rows = await q.orderBy("family_id").limit(limit).execute();
      const out: RotatingFamily[] = [];
      for (const r of rows) {
        const cur = Number(r.cur);
        const at = await db.selectFrom(T).select(["created_at"]).where("family_id", "=", r.family_id).where("key_version", "=", cur).executeTakeFirst();
        out.push({ familyId: r.family_id, versions: Number(r.n), current: cur, currentAt: ms(at?.created_at) });
      }
      return out;
    });
  }

  rewrap(row: KeyRow, fromKekId: string) {
    return this.run(async (db) => {
      const r = await db
        .updateTable(T)
        .set({ wrapped_dek: Buffer.from(row.wrappedDek), kek_id: row.kekId })
        .where("family_id", "=", row.familyId)
        .where("key_version", "=", row.keyVersion)
        .where("kek_id", "=", fromKekId)
        .executeTakeFirst();
      return Number(r.numUpdatedRows ?? 0) === 1;
    });
  }
}
