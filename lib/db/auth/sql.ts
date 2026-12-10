// S1б: хранилище входа на Kysely (новая область — сразу на обычном Postgres, без supabase-js; docs/REPOSITORY.md).
// Контракт — AuthStore (lib/auth/store.ts), тот же, что у MemoryAuthStore; контрактный тест — store.test.ts (PGlite).
// Ошибки — «<таблица>: <текст>», без почт и кодов (в базе их и нет — только HMAC и шифртекст).
import type { AccountRow, AuthStore, CodeRow, FamilyBrief, MyFamily, SessionRow } from "@/lib/auth/store";
import type { RateScope } from "@/lib/auth/core";
import type { FamilyRole } from "@/lib/auth/roles";
import { withTx, type DbOrTx } from "@/lib/db/sql/core";

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const CODE_COLS = ["id", "email_hmac", "code_hmac", "challenge_hmac", "purpose", "family_id", "attempts", "created_at", "expires_at", "used_at"] as const;
const ACCOUNT_COLS = ["id", "email_hmac", "email_enc", "created_at", "last_login_at"] as const;
const SESSION_COLS = ["id", "account_id", "device", "created_at", "last_seen_at", "reauth_at", "expires_at", "max_expires_at", "revoked_at"] as const;

const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === "23505";

export class SqlAuthStore implements AuthStore {
  constructor(private db: DbOrTx) {}

  async rateTimes(scope: RateScope, keyHash: string, since: string) {
    const rows = await tagged("auth_rate", () =>
      this.db
        .selectFrom("auth_rate")
        .select("created_at")
        .where("scope", "=", scope)
        .where("key_hash", "=", keyHash)
        .where("created_at", ">=", since)
        .orderBy("created_at", "desc")
        .limit(100)
        .execute(),
    );
    return rows.map((r) => r.created_at);
  }

  async addRate(scope: RateScope, keyHash: string, at: string) {
    await tagged("auth_rate", () => this.db.insertInto("auth_rate").values({ scope, key_hash: keyHash, created_at: at }).execute());
  }

  async lastCode(emailHmac: string) {
    const row = await tagged("auth_codes", () =>
      this.db.selectFrom("auth_codes").select(CODE_COLS).where("email_hmac", "=", emailHmac).orderBy("created_at", "desc").limit(1).executeTakeFirst(),
    );
    return (row as CodeRow | undefined) ?? null;
  }

  async insertCode(row: Omit<CodeRow, "id" | "attempts" | "used_at"> & { ip_hash: string | null }, at: string) {
    await tagged("auth_codes", () =>
      withTx(this.db, async (tx) => {
        await tx.updateTable("auth_codes").set({ used_at: at }).where("email_hmac", "=", row.email_hmac).where("used_at", "is", null).execute();
        await tx.insertInto("auth_codes").values(row).execute();
      }),
    );
  }

  async bumpAttempt(id: string, at: string) {
    return tagged("auth_codes", () =>
      withTx(this.db, async (tx) => {
        const r = await tx
          .updateTable("auth_codes")
          .set((eb) => ({ attempts: eb("attempts", "+", 1) }))
          .where("id", "=", id)
          .where("attempts", "<", 5)
          .returning("attempts")
          .executeTakeFirst();
        const n = r?.attempts ?? 5;
        if (n >= 5) await tx.updateTable("auth_codes").set({ used_at: at }).where("id", "=", id).where("used_at", "is", null).execute();
        return n;
      }),
    );
  }

  async useCode(id: string, at: string) {
    const r = await tagged("auth_codes", () =>
      this.db.updateTable("auth_codes").set({ used_at: at }).where("id", "=", id).where("used_at", "is", null).executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) === 1;
  }

  async accountByHmac(emailHmac: string) {
    const row = await tagged("accounts", () =>
      this.db.selectFrom("accounts").select(ACCOUNT_COLS).where("email_hmac", "=", emailHmac).where("deleted_at", "is", null).executeTakeFirst(),
    );
    return (row as AccountRow | undefined) ?? null;
  }

  async accountById(id: string) {
    const row = await tagged("accounts", () =>
      this.db.selectFrom("accounts").select(ACCOUNT_COLS).where("id", "=", id).where("deleted_at", "is", null).executeTakeFirst(),
    );
    return (row as AccountRow | undefined) ?? null;
  }

  async createAccount(emailHmac: string, emailEnc: string, at: string) {
    const ins = await tagged("accounts", () =>
      this.db
        .insertInto("accounts")
        .values({ email_hmac: emailHmac, email_enc: emailEnc, created_at: at })
        .onConflict((oc) => oc.column("email_hmac").doNothing())
        .returning(ACCOUNT_COLS)
        .executeTakeFirst(),
    );
    if (ins) return { account: ins as AccountRow, created: true };
    const existing = await this.accountByHmac(emailHmac);
    if (!existing) throw new Error("accounts: аккаунт не записался");
    return { account: existing, created: false };
  }

  async touchLogin(id: string, at: string) {
    await tagged("accounts", () => this.db.updateTable("accounts").set({ last_login_at: at }).where("id", "=", id).execute());
  }

  async insertSession(row: Omit<SessionRow, "id" | "revoked_at" | "last_seen_at"> & { token_hash: string }) {
    const r = await tagged("auth_sessions", () => this.db.insertInto("auth_sessions").values(row).returning("id").executeTakeFirstOrThrow());
    return r.id;
  }

  async sessionByHash(tokenHash: string) {
    const row = await tagged("auth_sessions", () =>
      this.db.selectFrom("auth_sessions").select(SESSION_COLS).where("token_hash", "=", tokenHash).executeTakeFirst(),
    );
    return (row as SessionRow | undefined) ?? null;
  }

  async touchSession(id: string, lastSeenAt: string, expiresAt: string) {
    await tagged("auth_sessions", () =>
      this.db.updateTable("auth_sessions").set({ last_seen_at: lastSeenAt, expires_at: expiresAt }).where("id", "=", id).execute(),
    );
  }

  async setReauth(id: string, at: string) {
    await tagged("auth_sessions", () => this.db.updateTable("auth_sessions").set({ reauth_at: at }).where("id", "=", id).execute());
  }

  async revokeSession(id: string, at: string) {
    await tagged("auth_sessions", () =>
      this.db.updateTable("auth_sessions").set({ revoked_at: at }).where("id", "=", id).where("revoked_at", "is", null).execute(),
    );
  }

  async familyBrief(familyId: string) {
    const row = await tagged("families", () =>
      this.db.selectFrom("families").select(["id", "contact", "created_at", "owner_claimed_at"]).where("id", "=", familyId).executeTakeFirst(),
    );
    return (row as FamilyBrief | undefined) ?? null;
  }

  async owner(familyId: string) {
    const row = await tagged("family_members", () =>
      this.db
        .selectFrom("family_members as m")
        .innerJoin("accounts as a", "a.id", "m.account_id")
        .select(["a.id as account_id", "a.email_hmac", "a.email_enc"])
        .where("m.family_id", "=", familyId)
        .where("m.role", "=", "owner")
        .executeTakeFirst(),
    );
    return row ?? null;
  }

  async role(familyId: string, accountId: string) {
    const row = await tagged("family_members", () =>
      this.db.selectFrom("family_members").select("role").where("family_id", "=", familyId).where("account_id", "=", accountId).executeTakeFirst(),
    );
    return (row?.role as FamilyRole | undefined) ?? null;
  }

  async claimOwner(familyId: string, accountId: string, at: string): Promise<"ok" | "taken"> {
    try {
      return await withTx(this.db, async (tx) => {
        const owner = await tx.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst();
        if (owner) return "taken" as const;
        await tx
          .insertInto("family_members")
          .values({ family_id: familyId, account_id: accountId, role: "owner", created_at: at })
          .onConflict((oc) => oc.columns(["family_id", "account_id"]).doUpdateSet({ role: "owner" }))
          .execute();
        await tx.updateTable("families").set({ owner_claimed_at: at }).where("id", "=", familyId).execute();
        // AUTH.md §6: привязка — в журнал доступа (actor — id аккаунта, без почты)
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: accountId, family_id: familyId, action: "claim", resource: "family_members" })
          .execute();
        return "ok" as const;
      });
    } catch (e) {
      if (isUniqueViolation(e)) return "taken";
      throw new Error(`family_members: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
    }
  }

  async myFamilies(accountId: string): Promise<MyFamily[]> {
    const rows = await tagged("family_members", () =>
      this.db
        .selectFrom("family_members as m")
        .innerJoin("families as f", "f.id", "m.family_id")
        .select(["m.family_id", "f.name", "m.role", "m.created_at"])
        .where("m.account_id", "=", accountId)
        .orderBy("m.created_at", "desc")
        .limit(50)
        .execute(),
    );
    return rows as MyFamily[];
  }
}
