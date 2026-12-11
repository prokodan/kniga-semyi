// А3б: порт TokenRows на Kysely (ссылки семей по хэшу, А1б). Тот же контракт, что SupabaseTokenRows (lib/db/token-service.ts) и
// MemoryTokenRows — один контрактный тест (lib/db/family/family.test.ts). Ошибки — как у PostgREST-пути: «таблицы нет» (42P01) →
// TokenTableMissing, остальное — «<что>: <код>» без значений.
import type { DbOrTx } from "../sql/core";
import { HASH_RE, type TokenKind } from "../token-core";
import { TokenTableMissing, type TokenRow, type TokenRows } from "../token-service";

const COLS = ["id", "family_id", "kind", "created_at", "revoked_at", "last_used_at"] as const;

const codeOf = (e: unknown): string => (e as { code?: string } | null)?.code ?? "db";

/** Postgres 42P01 — таблицы нет (код выложен раньше, чем migrate применил миграцию). */
function tableError(what: string, e: unknown): Error {
  return codeOf(e) === "42P01" ? new TokenTableMissing() : new Error(`${what}: ${codeOf(e)}`);
}

export class SqlTokenRows implements TokenRows {
  constructor(private db: DbOrTx) {}

  async byHash(hash: string) {
    if (!HASH_RE.test(hash)) return null;
    try {
      return (await this.db.selectFrom("family_tokens").select(COLS).where("token_hash", "=", hash).executeTakeFirst()) ?? null;
    } catch (e) {
      throw tableError("ссылка семьи", e);
    }
  }

  async insert(row: { id: string; family_id: string; token_hash: string; kind: TokenKind }) {
    try {
      await this.db.insertInto("family_tokens").values(row).onConflict((oc) => oc.column("token_hash").doNothing()).execute();
    } catch (e) {
      throw tableError("запись ссылки семьи", e);
    }
  }

  async touch(id: string, at: string) {
    await this.db.updateTable("family_tokens").set({ last_used_at: at }).where("id", "=", id).execute();
  }

  async active(familyId: string, kind: TokenKind) {
    try {
      return await this.db
        .selectFrom("family_tokens")
        .select(COLS)
        .where("family_id", "=", familyId)
        .where("kind", "=", kind)
        .where("revoked_at", "is", null)
        .execute();
    } catch (e) {
      throw tableError("ссылки семьи", e);
    }
  }

  async revokeAll(familyId: string, at: string, exceptHash: string) {
    try {
      const rows = await this.db
        .updateTable("family_tokens")
        .set({ revoked_at: at })
        .where("family_id", "=", familyId)
        .where("revoked_at", "is", null)
        .where("kind", "!=", "member") // Т10 (#1099): личные ссылки участников стоят на членстве — перевыпуск ссылки семьи их не трогает
        .where("token_hash", "!=", exceptHash)
        .returning("id")
        .execute();
      return rows.length;
    } catch (e) {
      throw tableError("отзыв ссылок семьи", e);
    }
  }

  async legacyFamilyId(token: string) {
    try {
      return (await this.db.selectFrom("families").select("id").where("access_token", "=", token).executeTakeFirst())?.id ?? null;
    } catch (e) {
      throw new Error(`поиск семьи: ${codeOf(e)}`);
    }
  }

  async legacyToken(familyId: string) {
    try {
      return (await this.db.selectFrom("families").select("access_token").where("id", "=", familyId).executeTakeFirst())?.access_token ?? null;
    } catch (e) {
      throw new Error(`семья: ${codeOf(e)}`);
    }
  }

  async accountOf(id: string) {
    try {
      return (await this.db.selectFrom("family_tokens").select("account_id").where("id", "=", id).executeTakeFirst())?.account_id ?? null;
    } catch (e) {
      throw tableError("личная ссылка", e);
    }
  }

  async insertMember(row: { id: string; family_id: string; token_hash: string; account_id: string }) {
    try {
      await this.db
        .insertInto("family_tokens")
        .values({ ...row, kind: "member" })
        .onConflict((oc) => oc.column("token_hash").doNothing())
        .execute();
    } catch (e) {
      throw tableError("запись личной ссылки", e);
    }
  }

  async activeMember(familyId: string, accountId: string) {
    try {
      return await this.db
        .selectFrom("family_tokens")
        .select(COLS)
        .where("family_id", "=", familyId)
        .where("kind", "=", "member")
        .where("account_id", "=", accountId)
        .where("revoked_at", "is", null)
        .execute();
    } catch (e) {
      throw tableError("личные ссылки", e);
    }
  }

  async revokeMember(familyId: string, accountId: string, at: string) {
    try {
      const rows = await this.db
        .updateTable("family_tokens")
        .set({ revoked_at: at })
        .where("family_id", "=", familyId)
        .where("kind", "=", "member")
        .where("account_id", "=", accountId)
        .where("revoked_at", "is", null)
        .returning("id")
        .execute();
      return rows.length;
    } catch (e) {
      throw tableError("отзыв личных ссылок", e);
    }
  }

  async setLegacy(familyId: string, token: string | null) {
    try {
      await this.db.updateTable("families").set({ access_token: token }).where("id", "=", familyId).execute();
    } catch (e) {
      throw new Error(`ссылка семьи: ${codeOf(e)}`);
    }
  }
}

export type { TokenRow };
