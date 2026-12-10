// А4-1: keystore на Kysely — таблица keystore.family_keys (миграция 20261211120000_keystore.sql). Схема keystore не в
// типах public (lib/db/sql/schema.ts генерируется только по public) — здесь свой узкий тип таблицы.
import type { Kysely } from "kysely";
import type { DbOrTx } from "../sql/core";
import type { KeyRow, KeyStore } from "./index";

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

export class SqlKeyStore implements KeyStore {
  private readonly db: Kysely<KeystoreDb>;
  constructor(db: DbOrTx) {
    this.db = db as unknown as Kysely<KeystoreDb>;
  }

  async current(familyId: string) {
    const r = await this.db
      .selectFrom(T)
      .select(["family_id", "key_version", "wrapped_dek", "kek_id"])
      .where("family_id", "=", familyId)
      .orderBy("key_version", "desc")
      .limit(1)
      .executeTakeFirst();
    return r ? toRow(r) : null;
  }

  async version(familyId: string, keyVersion: number) {
    const r = await this.db
      .selectFrom(T)
      .select(["family_id", "key_version", "wrapped_dek", "kek_id"])
      .where("family_id", "=", familyId)
      .where("key_version", "=", keyVersion)
      .executeTakeFirst();
    return r ? toRow(r) : null;
  }

  async insert(row: KeyRow) {
    await this.db
      .insertInto(T)
      .values({ family_id: row.familyId, key_version: row.keyVersion, wrapped_dek: Buffer.from(row.wrappedDek), kek_id: row.kekId })
      .onConflict((oc) => oc.columns(["family_id", "key_version"]).doNothing())
      .execute();
    const won = await this.version(row.familyId, row.keyVersion);
    if (!won) throw new Error("keystore: ключ не записался");
    return won;
  }

  async destroy(familyId: string) {
    const r = await this.db.deleteFrom(T).where("family_id", "=", familyId).executeTakeFirst();
    return Number(r.numDeletedRows ?? 0);
  }
}
