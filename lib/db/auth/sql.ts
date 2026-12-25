// S1б: хранилище входа на Kysely (новая область — сразу на обычном Postgres, без supabase-js; docs/REPOSITORY.md).
// Контракт — AuthStore (lib/auth/store.ts), тот же, что у MemoryAuthStore; контрактный тест — store.test.ts (PGlite).
// Ошибки — «<таблица>: <текст>», без почт и кодов (в базе их и нет — только HMAC и шифртекст).
import { centersOn } from "@/lib/centers/on";
import { bookClaimed } from "../centers/sql";
import {
  shortId,
  type AcceptOutcome,
  type AccountRow,
  type AuthStore,
  type CodeRow,
  type DeleteAccountOutcome,
  type EmailChangeRow,
  type FamilyBrief,
  type FinishTransferOutcome,
  type InviteRow,
  type MemberRow,
  type MyFamily,
  type OwnerTransferRow,
  type PurgeCounts,
  type SessionRow,
  type TransferCancelReason,
} from "@/lib/auth/store";
import type { RateScope } from "@/lib/auth/core";
import type { FamilyRole, InviteRole } from "@/lib/auth/roles";
import { withTx, type DbOrTx } from "@/lib/db/sql/core";

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const CODE_COLS = ["id", "email_hmac", "code_hmac", "challenge_hmac", "purpose", "family_id", "attempts", "created_at", "expires_at", "used_at"] as const;
const ACCOUNT_COLS = ["id", "email_hmac", "email_enc", "created_at", "last_login_at", "email_bounced_at", "name_enc"] as const;
const SESSION_COLS = ["id", "account_id", "device", "created_at", "last_seen_at", "reauth_at", "expires_at", "max_expires_at", "revoked_at"] as const;

const CHANGE_COLS = ["id", "account_id", "session_id", "new_email_hmac", "new_email_enc", "old_code_hmac", "new_code_hmac", "attempts", "created_at", "expires_at", "used_at"] as const;

const TRANSFER_COLS = ["id", "family_id", "from_account", "to_account", "token_hmac", "created_at", "expires_at", "confirmed_at", "cancelled_at", "cancel_reason"] as const;

const INVITE_COLS = ["id", "family_id", "email_hmac", "email_enc", "code_hmac", "role", "invited_by", "attempts", "created_at", "expires_at", "accepted_at", "revoked_at"] as const;

const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === "23505";

export class SqlAuthStore implements AuthStore {
  /**
   * o.mergeGate (А6-2, флаг regions_v1): участник с family_members.merge_pending_at (объединён переездом книги по почте)
   * получает роль и книгу в «Мои книги» только после верного кода — его снимает touchLogin. Без флага колонку не трогаем.
   */
  constructor(
    private db: DbOrTx,
    private o: { mergeGate?: boolean } = {},
  ) {}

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

  async touchLogin(id: string, at: string, o: { mailbox?: boolean } = {}) {
    // S1г: вход через Google ящик не подтверждает — только last_login_at (пометку «не принимает письма» и объединение не трогаем)
    if (o.mailbox === false) {
      await tagged("accounts", () => this.db.updateTable("accounts").set({ last_login_at: at }).where("id", "=", id).execute());
      return;
    }
    await tagged("accounts", () => this.db.updateTable("accounts").set({ last_login_at: at, email_bounced_at: null }).where("id", "=", id).execute());
    // А6-2 (#1114 п. 2): верный код этого аккаунта — подтверждение объединения: книги, пришедшие переездом, становятся видны
    if (this.o.mergeGate) {
      await tagged("family_members", () =>
        this.db.updateTable("family_members").set({ merge_pending_at: null }).where("account_id", "=", id).where("merge_pending_at", "is not", null).execute(),
      );
    }
  }


  async logLogin(i: { accountId: string; method: "google"; ipHash: string; at: string }) {
    // S1г: вход через Google — в журнал доступа (как claim: actor — id аккаунта, без почты; семьи у входа нет)
    await tagged("access_log", () =>
      this.db
        .insertInto("access_log")
        .values({ at: i.at, actor_kind: "family", actor_id: i.accountId, family_id: null, action: `login_${i.method}`, ip_hash: i.ipHash })
        .execute(),
    );
  }

  async googleSubject(accountId: string) {
    const row = await tagged("accounts", () =>
      this.db.selectFrom("accounts").select("google_sub_hmac").where("id", "=", accountId).where("deleted_at", "is", null).executeTakeFirst(),
    );
    return row?.google_sub_hmac ?? null;
  }

  async setGoogleSubject(accountId: string, subHmac: string | null) {
    await tagged("accounts", () => this.db.updateTable("accounts").set({ google_sub_hmac: subHmac }).where("id", "=", accountId).execute());
  }

  async setEmailBounced(emailHmac: string, at: string | null) {
    await tagged("accounts", () => {
      let q = this.db.updateTable("accounts").set({ email_bounced_at: at }).where("email_hmac", "=", emailHmac);
      // пометить — только если ещё не помечена (время первого отказа); снять — только если помечена (без лишних записей)
      q = at === null ? q.where("email_bounced_at", "is not", null) : q.where("email_bounced_at", "is", null);
      return q.execute();
    });
  }

  async emailBounced(emailHmac: string) {
    const r = await tagged("accounts", () =>
      this.db.selectFrom("accounts").select("email_bounced_at").where("email_hmac", "=", emailHmac).where("deleted_at", "is", null).executeTakeFirst(),
    );
    return Boolean(r?.email_bounced_at);
  }

  async setName(accountId: string, nameEnc: string | null) {
    await tagged("accounts", () =>
      this.db.updateTable("accounts").set({ name_enc: nameEnc }).where("id", "=", accountId).where("deleted_at", "is", null).execute(),
    );
  }

  /** А-шапка (#1663): владелец книги — отказ; иначе строка удаляется, остальное — каскадом (FK on delete cascade / set null). */
  async deleteAccount(accountId: string, at: string): Promise<DeleteAccountOutcome> {
    return tagged("accounts", () =>
      withTx(this.db, async (tx) => {
        const a = await tx.selectFrom("accounts").select("id").where("id", "=", accountId).forUpdate().executeTakeFirst();
        if (!a) return { kind: "gone" as const };
        const mine = await tx.selectFrom("family_members").select(["family_id", "role"]).where("account_id", "=", accountId).forUpdate().execute();
        if (mine.some((m) => m.role === "owner")) return { kind: "owner" as const };
        const left = mine.map((m) => ({ familyId: m.family_id, role: m.role as FamilyRole }));
        // А2 (#1667): участие в чужих книгах снимается — в журнал каждой книги «вышел из книги» (как сам участник)
        if (left.length) {
          await tx
            .insertInto("access_log")
            .values(left.map((l) => ({ at, actor_kind: "family" as const, actor_id: accountId, family_id: l.familyId, action: "member_leave", resource: `member:${l.role}` })))
            .execute();
        }
        // заказы остаются у книг — обезличенно (ссылка на аккаунт снимается; суммы и позиции — у книги)
        await tx.updateTable("orders").set({ account_id: null }).where("account_id", "=", accountId).execute();
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: accountId, family_id: null, action: "account_delete", resource: `account:${shortId(accountId)};books:${left.length}` })
          .execute();
        await tx.deleteFrom("accounts").where("id", "=", accountId).execute();
        return { kind: "ok" as const, left };
      }),
    );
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

  async listSessions(accountId: string, now: string) {
    const rows = await tagged("auth_sessions", () =>
      this.db
        .selectFrom("auth_sessions")
        .select(SESSION_COLS)
        .where("account_id", "=", accountId)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", now)
        .where("max_expires_at", ">", now)
        .orderBy((eb) => eb.fn.coalesce("last_seen_at", "created_at"), "desc")
        .limit(20)
        .execute(),
    );
    return rows as SessionRow[];
  }

  async revokeOne(accountId: string, sessionId: string, at: string) {
    const r = await tagged("auth_sessions", () =>
      this.db
        .updateTable("auth_sessions")
        .set({ revoked_at: at })
        .where("id", "=", sessionId)
        .where("account_id", "=", accountId)
        .where("revoked_at", "is", null)
        .executeTakeFirst(),
    );
    return Number(r.numUpdatedRows) === 1;
  }

  async revokeAll(accountId: string, at: string, exceptId?: string | null) {
    const r = await tagged("auth_sessions", () => {
      let q = this.db.updateTable("auth_sessions").set({ revoked_at: at }).where("account_id", "=", accountId).where("revoked_at", "is", null);
      if (exceptId) q = q.where("id", "<>", exceptId);
      return q.executeTakeFirst();
    });
    return Number(r.numUpdatedRows);
  }

  async openEmailChange(accountId: string) {
    const row = await tagged("email_changes", () =>
      this.db.selectFrom("email_changes").select(CHANGE_COLS).where("account_id", "=", accountId).where("used_at", "is", null).orderBy("created_at", "desc").limit(1).executeTakeFirst(),
    );
    return (row as EmailChangeRow | undefined) ?? null;
  }

  async insertEmailChange(row: Omit<EmailChangeRow, "attempts" | "used_at">, at: string) {
    await tagged("email_changes", () =>
      withTx(this.db, async (tx) => {
        await tx.updateTable("email_changes").set({ used_at: at }).where("account_id", "=", row.account_id).where("used_at", "is", null).execute();
        await tx.insertInto("email_changes").values(row).execute();
      }),
    );
  }

  async bumpEmailChange(id: string, at: string) {
    return tagged("email_changes", () =>
      withTx(this.db, async (tx) => {
        const r = await tx
          .updateTable("email_changes")
          .set((eb) => ({ attempts: eb("attempts", "+", 1) }))
          .where("id", "=", id)
          .where("attempts", "<", 5)
          .returning("attempts")
          .executeTakeFirst();
        const n = r?.attempts ?? 5;
        if (n >= 5) await tx.updateTable("email_changes").set({ used_at: at }).where("id", "=", id).where("used_at", "is", null).execute();
        return n;
      }),
    );
  }

  async finishEmailChange(id: string, o: { accountId: string; newHmac: string; newEnc: string; exceptSessionId: string; at: string }) {
    try {
      return await withTx(this.db, async (tx) => {
        const used = await tx.updateTable("email_changes").set({ used_at: o.at }).where("id", "=", id).where("used_at", "is", null).executeTakeFirst();
        if (Number(used.numUpdatedRows) !== 1) return "gone" as const;
        const acc = await tx
          .updateTable("accounts")
          .set({ email_hmac: o.newHmac, email_enc: o.newEnc, email_bounced_at: null, google_sub_hmac: null }) // Т14: новый ящик — Google заново
          .where("id", "=", o.accountId)
          .where("deleted_at", "is", null)
          .executeTakeFirst();
        if (Number(acc.numUpdatedRows) !== 1) return "gone" as const;
        await tx
          .updateTable("auth_sessions")
          .set({ revoked_at: o.at })
          .where("account_id", "=", o.accountId)
          .where("id", "<>", o.exceptSessionId)
          .where("revoked_at", "is", null)
          .execute();
        return "ok" as const;
      });
    } catch (e) {
      if (!isUniqueViolation(e)) throw new Error(`accounts: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
      // новый адрес уже чей-то: транзакция откатилась вместе с погашением заявки — гасим её отдельно, коды сгорают
      await tagged("email_changes", () => this.db.updateTable("email_changes").set({ used_at: o.at }).where("id", "=", id).where("used_at", "is", null).execute());
      return "taken" as const;
    }
  }

  async purge(o: { now: string; olderThan: string; revokedBefore: string; limit: number }): Promise<PurgeCounts> {
    const count = (r: { numDeletedRows: bigint }) => Number(r.numDeletedRows);
    const codes = await tagged("auth_codes", () =>
      this.db
        .deleteFrom("auth_codes")
        .where("id", "in", (qb) => qb.selectFrom("auth_codes").select("id").where("created_at", "<", o.olderThan).limit(o.limit))
        .executeTakeFirst(),
    );
    const rate = await tagged("auth_rate", () =>
      this.db
        .deleteFrom("auth_rate")
        .where("id", "in", (qb) => qb.selectFrom("auth_rate").select("id").where("created_at", "<", o.olderThan).limit(o.limit))
        .executeTakeFirst(),
    );
    const sessions = await tagged("auth_sessions", () =>
      this.db
        .deleteFrom("auth_sessions")
        .where("id", "in", (qb) =>
          qb
            .selectFrom("auth_sessions")
            .select("id")
            .where((eb) => eb.or([eb("expires_at", "<", o.now), eb("max_expires_at", "<", o.now), eb.and([eb("revoked_at", "is not", null), eb("revoked_at", "<", o.revokedBefore)])]))
            .limit(o.limit),
        )
        .executeTakeFirst(),
    );
    const changes = await tagged("email_changes", () =>
      this.db
        .deleteFrom("email_changes")
        .where("id", "in", (qb) => qb.selectFrom("email_changes").select("id").where("created_at", "<", o.olderThan).limit(o.limit))
        .executeTakeFirst(),
    );
    return { codes: count(codes), rate: count(rate), sessions: count(sessions), changes: count(changes) };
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
      this.db
        .selectFrom("family_members")
        .select("role")
        .where("family_id", "=", familyId)
        .where("account_id", "=", accountId)
        .$if(Boolean(this.o.mergeGate), (q) => q.where("merge_pending_at", "is", null)) // А6-2: объединённый переездом — после кода
        .executeTakeFirst(),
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
        if (centersOn()) await bookClaimed(tx, familyId, at); // Ц1: книга центра теперь у семьи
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
        .$if(Boolean(this.o.mergeGate), (q) => q.where("m.merge_pending_at", "is", null)) // А6-2: книга, пришедшая переездом, — после кода
        .orderBy("m.created_at", "desc")
        .limit(50)
        .execute(),
    );
    return rows as MyFamily[];
  }

  // ── Т9 (#1080): участники и приглашения соавторов ──

  async familyMembers(familyId: string): Promise<MemberRow[]> {
    const rows = await tagged("family_members", () =>
      this.db
        .selectFrom("family_members as m")
        .innerJoin("accounts as a", "a.id", "m.account_id")
        .select(["m.account_id", "m.role", "a.email_hmac", "a.email_enc", "m.created_at"])
        .where("m.family_id", "=", familyId)
        .orderBy((eb) => eb.case().when("m.role", "=", "owner").then(0).else(1).end())
        .orderBy("m.created_at", "asc")
        .limit(50)
        .execute(),
    );
    return rows as MemberRow[];
  }

  async openInvites(familyId: string, now: string): Promise<InviteRow[]> {
    const rows = await tagged("family_invites", () =>
      this.db
        .selectFrom("family_invites")
        .select(INVITE_COLS)
        .where("family_id", "=", familyId)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", now)
        .orderBy("created_at", "desc")
        .limit(50)
        .execute(),
    );
    return rows as InviteRow[];
  }

  async openInvitesFor(emailHmac: string, now: string): Promise<InviteRow[]> {
    const rows = await tagged("family_invites", () =>
      this.db
        .selectFrom("family_invites")
        .select(INVITE_COLS)
        .where("email_hmac", "=", emailHmac)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", now)
        .limit(20)
        .execute(),
    );
    return rows as InviteRow[];
  }

  async acceptedInvite(emailHmac: string, codeHmac: string): Promise<InviteRow | null> {
    const row = await tagged("family_invites", () =>
      this.db
        .selectFrom("family_invites")
        .select(INVITE_COLS)
        .where("email_hmac", "=", emailHmac)
        .where("code_hmac", "=", codeHmac)
        .where("accepted_at", "is not", null)
        .orderBy("accepted_at", "desc")
        .limit(1)
        .executeTakeFirst(),
    );
    return (row as InviteRow | undefined) ?? null;
  }

  async insertInvite(row: Omit<InviteRow, "attempts" | "accepted_at" | "revoked_at">, at: string) {
    await tagged("family_invites", () =>
      withTx(this.db, async (tx) => {
        await tx
          .updateTable("family_invites")
          .set({ revoked_at: at })
          .where("family_id", "=", row.family_id)
          .where("email_hmac", "=", row.email_hmac)
          .where("accepted_at", "is", null)
          .where("revoked_at", "is", null)
          .execute();
        await tx.insertInto("family_invites").values(row).execute();
        // Т10 (#1099): приглашение — в журнал доступа (actor — id аккаунта; почты и кода нет, в resource — только роль)
        if (row.invited_by) {
          await tx
            .insertInto("access_log")
            .values({ at, actor_kind: "family", actor_id: row.invited_by, family_id: row.family_id, action: "invite", resource: `invite:${row.role}` })
            .execute();
        }
      }),
    );
  }

  async bumpInvites(emailHmac: string, at: string) {
    const rows = await tagged("family_invites", () =>
      this.db
        .updateTable("family_invites")
        .set((eb) => ({
          attempts: eb.fn<number>("least", [eb.lit(5), eb("attempts", "+", 1)]),
          revoked_at: eb.case().when("attempts", ">=", 4).then(at).else(eb.ref("revoked_at")).end(),
        }))
        .where("email_hmac", "=", emailHmac)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .returning("attempts")
        .execute(),
    );
    return rows.reduce((m, r) => Math.max(m, r.attempts), 0);
  }

  async acceptInvite(id: string, accountId: string, at: string): Promise<AcceptOutcome> {
    return tagged("family_invites", () =>
      withTx(this.db, async (tx) => {
        const inv = await tx
          .updateTable("family_invites")
          .set({ accepted_at: at, accepted_by: accountId })
          .where("id", "=", id)
          .where("accepted_at", "is", null)
          .where("revoked_at", "is", null)
          .returning(["family_id", "role", "invited_by"])
          .executeTakeFirst();
        if (!inv) return "gone" as const;
        const added = await tx
          .insertInto("family_members")
          .values({ family_id: inv.family_id, account_id: accountId, role: inv.role, invited_by: inv.invited_by, created_at: at })
          .onConflict((oc) => oc.columns(["family_id", "account_id"]).doNothing())
          .returning("account_id")
          .executeTakeFirst();
        if (!added) return "already" as const;
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: accountId, family_id: inv.family_id, action: "invite_accept", resource: `invite:${inv.role}` })
          .execute();
        return "ok" as const;
      }),
    );
  }

  async revokeInvite(familyId: string, id: string, at: string, by: string) {
    return tagged("family_invites", () =>
      withTx(this.db, async (tx) => {
        const r = await tx
          .updateTable("family_invites")
          .set({ revoked_at: at })
          .where("id", "=", id)
          .where("family_id", "=", familyId)
          .where("accepted_at", "is", null)
          .where("revoked_at", "is", null)
          .returning("role")
          .executeTakeFirst();
        if (!r) return false;
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: by, family_id: familyId, action: "invite_revoke", resource: `invite:${r.role}` })
          .execute();
        return true;
      }),
    );
  }

  async removeMember(familyId: string, accountId: string, at: string, by: string) {
    return tagged("family_members", () =>
      withTx(this.db, async (tx) => {
        const r = await tx
          .deleteFrom("family_members")
          .where("family_id", "=", familyId)
          .where("account_id", "=", accountId)
          .where("role", "<>", "owner")
          .returning("role")
          .executeTakeFirst();
        if (!r) return false;
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: by, family_id: familyId, action: by === accountId ? "member_leave" : "member_remove", resource: `member:${r.role}` })
          .execute();
        return true;
      }),
    );
  }

  /** А5-2 (#1112): роль участника (не владельца) и запись «member_role» — одной транзакцией; строка блокируется, гонка двух смен — по очереди. */
  async setMemberRole(familyId: string, accountId: string, role: InviteRole, at: string, by: string) {
    return tagged("family_members", () =>
      withTx(this.db, async (tx) => {
        const cur = await tx
          .selectFrom("family_members")
          .select("role")
          .where("family_id", "=", familyId)
          .where("account_id", "=", accountId)
          .where("role", "<>", "owner")
          .forUpdate()
          .executeTakeFirst();
        if (!cur) return false;
        if (cur.role === role) return true; // уже такая — без записи в журнал
        await tx.updateTable("family_members").set({ role }).where("family_id", "=", familyId).where("account_id", "=", accountId).where("role", "<>", "owner").execute();
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: by, family_id: familyId, action: "member_role", resource: `role:${cur.role}->${role}` })
          .execute();
        return true;
      }),
    );
  }

  // ── А2 (#1667, флаг account_nav): передача владения ──

  async openTransfer(familyId: string) {
    const row = await tagged("owner_transfers", () =>
      this.db
        .selectFrom("owner_transfers")
        .select(TRANSFER_COLS)
        .where("family_id", "=", familyId)
        .where("confirmed_at", "is", null)
        .where("cancelled_at", "is", null)
        .orderBy("created_at", "desc")
        .executeTakeFirst(),
    );
    return (row as OwnerTransferRow | undefined) ?? null;
  }

  async transferByToken(tokenHmac: string) {
    const row = await tagged("owner_transfers", () => this.db.selectFrom("owner_transfers").select(TRANSFER_COLS).where("token_hmac", "=", tokenHmac).executeTakeFirst());
    return (row as OwnerTransferRow | undefined) ?? null;
  }

  async insertTransfer(row: Omit<OwnerTransferRow, "confirmed_at" | "cancelled_at" | "cancel_reason">, at: string) {
    await tagged("owner_transfers", () =>
      withTx(this.db, async (tx) => {
        await tx
          .updateTable("owner_transfers")
          .set({ cancelled_at: at, cancel_reason: "replaced" })
          .where("family_id", "=", row.family_id)
          .where("confirmed_at", "is", null)
          .where("cancelled_at", "is", null)
          .execute();
        await tx.insertInto("owner_transfers").values(row).execute();
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: row.from_account, family_id: row.family_id, action: "owner_transfer_ask", resource: `to:${shortId(row.to_account)}` })
          .execute();
      }),
    );
  }

  async cancelTransfer(id: string, reason: TransferCancelReason, at: string, by: string) {
    return tagged("owner_transfers", () =>
      withTx(this.db, async (tx) => {
        const r = await tx
          .updateTable("owner_transfers")
          .set({ cancelled_at: at, cancel_reason: reason })
          .where("id", "=", id)
          .where("confirmed_at", "is", null)
          .where("cancelled_at", "is", null)
          .returning(["family_id", "to_account"])
          .executeTakeFirst();
        if (!r) return false;
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: by, family_id: r.family_id, action: "owner_transfer_cancel", resource: `to:${shortId(r.to_account)};${reason}` })
          .execute();
        return true;
      }),
    );
  }

  /** Строки передачи и обоих участников блокируются: гонка «подтвердить» с «отменить» / «снять соавтора» — по очереди. */
  async finishTransfer(id: string, at: string): Promise<FinishTransferOutcome> {
    return tagged("owner_transfers", () =>
      withTx(this.db, async (tx) => {
        const x = await tx.selectFrom("owner_transfers").select(TRANSFER_COLS).where("id", "=", id).forUpdate().executeTakeFirst();
        if (!x || x.confirmed_at || x.cancelled_at) return "gone" as const;
        if (Date.parse(x.expires_at) <= Date.parse(at)) return "expired" as const;
        const roles = await tx
          .selectFrom("family_members")
          .select(["account_id", "role"])
          .where("family_id", "=", x.family_id)
          .where("account_id", "in", [x.from_account, x.to_account])
          .forUpdate()
          .execute();
        const from = roles.find((r) => r.account_id === x.from_account)?.role;
        const to = roles.find((r) => r.account_id === x.to_account)?.role;
        const bad: FinishTransferOutcome | null = from !== "owner" ? "not_owner" : to !== "editor" ? "not_member" : null;
        if (bad) {
          await tx.updateTable("owner_transfers").set({ cancelled_at: at, cancel_reason: "gone" }).where("id", "=", id).execute();
          await tx
            .insertInto("access_log")
            .values({ at, actor_kind: "family", actor_id: x.to_account, family_id: x.family_id, action: "owner_transfer_cancel", resource: `to:${shortId(x.to_account)};gone` })
            .execute();
          return bad;
        }
        // порядок важен: в книге один владелец (частичный уникальный индекс) — сначала прежний становится соавтором
        await tx.updateTable("family_members").set({ role: "editor" }).where("family_id", "=", x.family_id).where("account_id", "=", x.from_account).execute();
        await tx.updateTable("family_members").set({ role: "owner" }).where("family_id", "=", x.family_id).where("account_id", "=", x.to_account).execute();
        await tx.updateTable("owner_transfers").set({ confirmed_at: at }).where("id", "=", id).execute();
        await tx
          .insertInto("access_log")
          .values({ at, actor_kind: "family", actor_id: x.to_account, family_id: x.family_id, action: "owner_transfer", resource: `from:${shortId(x.from_account)}-to:${shortId(x.to_account)}` })
          .execute();
        return "ok" as const;
      }),
    );
  }

  /** #1670: занятые строки (идёт подтверждение или отмена) пропускаем — их возьмёт следующий запуск, если останутся открытыми. */
  async expireTransfers(o: { at: string; limit: number }) {
    return tagged("owner_transfers", () =>
      withTx(this.db, async (tx) => {
        const due = await tx
          .selectFrom("owner_transfers")
          .select(["id", "family_id", "from_account", "to_account"])
          .where("confirmed_at", "is", null)
          .where("cancelled_at", "is", null)
          .where("expires_at", "<=", o.at)
          .orderBy("expires_at")
          .limit(o.limit)
          .forUpdate()
          .skipLocked()
          .execute();
        if (!due.length) return 0;
        await tx
          .updateTable("owner_transfers")
          .set({ cancelled_at: o.at, cancel_reason: "expired" })
          .where(
            "id",
            "in",
            due.map((x) => x.id),
          )
          .execute();
        await tx
          .insertInto("access_log")
          .values(
            due.map((x) => ({ at: o.at, actor_kind: "family" as const, actor_id: x.from_account, family_id: x.family_id, action: "owner_transfer_cancel", resource: `to:${shortId(x.to_account)};expired` })),
          )
          .execute();
        return due.length;
      }),
    );
  }
}
