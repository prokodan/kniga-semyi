// Ф9 (#2042, флаг support_email_change): хранилище смены почты через поддержку — область staff, Kysely. Контракт —
// EmailChangeStore (lib/staff/email-change.ts); тест — lib/db/staff/email-change.test.ts (PGlite со всеми миграциями).
// Каждый шаг и его строка access_log — в одной транзакции: журнал не записался — шага не было. Условия шага стоят в самом
// UPDATE (а не только в проверке до него): два одновременных нажатия не пройдут оба.
import { withTx, type DbOrTx, type Tx } from "@/lib/db/sql/core";
import type { ChangeAccount, ChangeClose, ChangeLog, ChangeRow, EmailChangeStore, NewChange } from "@/lib/staff/email-change";
import { EMAIL_CHANGE_ROLES, SETTLED_HOURS } from "@/lib/staff/email-change";

const COLS = [
  "id",
  "account_id",
  "old_email_hmac",
  "new_email_hmac",
  "new_email_enc",
  "confirm_hmac",
  "code_hmac",
  "attempts",
  "sends",
  "code_sent_at",
  "cancel_hmac",
  "old_notice",
  "basis",
  "ticket",
  "requested_by",
  "requested_at",
  "not_before",
  "expires_at",
  "code_ok_at",
  "approved_by",
  "approved_at",
  "applied_at",
  "closed_at",
  "close_reason",
] as const;
const T = "support_email_changes" as const;

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const isUnique = (e: unknown) => (e as { code?: unknown } | null)?.code === "23505";
const done = (r: { numUpdatedRows: bigint }) => Number(r.numUpdatedRows) === 1;

async function tagged<R>(run: () => Promise<R>): Promise<R> {
  try {
    return await run();
  } catch (e) {
    // только код и начало текста: значений полей (HMAC, шифртекст) в журнал ошибок не отдаём
    throw new Error(`${T}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const journal = (tx: DbOrTx, e: ChangeLog, at: string) => tx.insertInto("access_log").values({ ...e, family_id: null, at }).execute();

/** Откат транзакции с готовым ответом: шаг не подошёл — и строки журнала о нём тоже нет. */
class Stop extends Error {
  constructor(readonly result: "changed" | "gone") {
    super(result);
  }
}

export class SqlEmailChangeStore implements EmailChangeStore {
  constructor(private db: DbOrTx) {}

  /** Журнал и шаг вместе; шаг не изменил строку — откат, false. */
  private step(log: ChangeLog, at: string, run: (tx: Tx) => Promise<boolean>): Promise<boolean> {
    return tagged(async () => {
      try {
        return await withTx(this.db, async (tx) => {
          await journal(tx, log, at);
          if (!(await run(tx))) throw new Stop("gone");
          return true;
        });
      } catch (e) {
        if (e instanceof Stop) return false;
        throw e;
      }
    });
  }

  async log(e: ChangeLog, at: string) {
    await tagged(() => journal(this.db, e, at));
  }

  private async account(col: "id" | "email_hmac", v: string): Promise<ChangeAccount | null> {
    const r = await tagged(() => this.db.selectFrom("accounts").select(["id", "email_hmac", "email_enc"]).where(col, "=", v).where("deleted_at", "is", null).executeTakeFirst());
    return r ?? null;
  }
  accountByHmac(emailHmac: string) {
    return this.account("email_hmac", emailHmac);
  }
  async accountById(id: string) {
    return isUuid(id) ? this.account("id", id) : null;
  }

  async bookCount(accountId: string) {
    const r = await tagged(() => this.db.selectFrom("family_members").select((eb) => eb.fn.countAll<number>().as("n")).where("account_id", "=", accountId).executeTakeFirst());
    return Number(r?.n ?? 0);
  }

  /** Книга для языка письма: своя (владелец), иначе любая. */
  async familyOf(accountId: string): Promise<string | null> {
    const rows = await tagged(() => this.db.selectFrom("family_members").select(["family_id", "role"]).where("account_id", "=", accountId).limit(50).execute());
    return (rows.find((r) => r.role === "owner") ?? rows[0])?.family_id ?? null;
  }

  async isStaffEmail(emailHmac: string) {
    return (await tagged(() => this.db.selectFrom("staff").select("id").where("email_hmac", "=", emailHmac).executeTakeFirst())) !== undefined;
  }

  async startedSince(by: { staffId?: string; accountId?: string }, since: string) {
    let q = this.db.selectFrom(T).select((eb) => eb.fn.countAll<number>().as("n")).where("requested_at", ">", since);
    if (by.staffId) q = q.where("requested_by", "=", by.staffId);
    if (by.accountId) q = q.where("account_id", "=", by.accountId);
    const r = await tagged(() => q.executeTakeFirst());
    return Number(r?.n ?? 0);
  }

  async insert(row: NewChange, log: ChangeLog) {
    try {
      await withTx(this.db, async (tx) => {
        await journal(tx, log, row.requested_at);
        await tx.insertInto(T).values(row).execute();
      });
      return true;
    } catch (e) {
      if (isUnique(e)) return false;
      throw new Error(`${T}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
    }
  }

  async noteOld(id: string, notice: "sent" | "rejected") {
    await tagged(() => this.db.updateTable(T).set({ old_notice: notice }).where("id", "=", id).execute());
  }

  private async one(col: "id" | "confirm_hmac" | "cancel_hmac", v: string): Promise<ChangeRow | null> {
    const r = await tagged(() => this.db.selectFrom(T).select(COLS).where(col, "=", v).executeTakeFirst());
    return (r as ChangeRow | undefined) ?? null;
  }
  async byId(id: string) {
    return isUuid(id) ? this.one("id", id) : null;
  }
  byConfirm(hmac: string) {
    return this.one("confirm_hmac", hmac);
  }
  byCancel(hmac: string) {
    return this.one("cancel_hmac", hmac);
  }
  async openFor(accountId: string) {
    if (!isUuid(accountId)) return null;
    const r = await tagged(() =>
      this.db.selectFrom(T).select(COLS).where("account_id", "=", accountId).where("closed_at", "is", null).where("applied_at", "is", null).orderBy("requested_at", "desc").limit(1).executeTakeFirst(),
    );
    return (r as ChangeRow | undefined) ?? null;
  }
  async list(limit: number) {
    return (await tagged(() => this.db.selectFrom(T).select(COLS).orderBy("requested_at", "desc").limit(limit).execute())) as ChangeRow[];
  }

  newLetter(id: string, o: { confirmHmac: string; codeHmac: string; at: string; lastSentBefore: string; maxSends: number }, log: ChangeLog) {
    return this.step(log, o.at, async (tx) =>
      done(
        await tx
          .updateTable(T)
          .set((eb) => ({ confirm_hmac: o.confirmHmac, code_hmac: o.codeHmac, attempts: 0, sends: eb("sends", "+", 1), code_sent_at: o.at }))
          .where("id", "=", id)
          .where("closed_at", "is", null)
          .where("applied_at", "is", null)
          .where("code_ok_at", "is", null)
          .where("expires_at", ">", o.at)
          .where("code_sent_at", "<=", o.lastSentBefore)
          .where("sends", "<", o.maxSends)
          .executeTakeFirst(),
      ),
    );
  }

  async takeAttempt(id: string, confirmHmac: string) {
    const r = await tagged(() =>
      this.db
        .updateTable(T)
        .set((eb) => ({ attempts: eb("attempts", "+", 1) }))
        .where("id", "=", id)
        .where("confirm_hmac", "=", confirmHmac)
        .where("closed_at", "is", null)
        .where("applied_at", "is", null)
        .where("code_ok_at", "is", null)
        .where("attempts", "<", 5)
        .returning("attempts")
        .executeTakeFirst(),
    );
    return r?.attempts ?? null;
  }

  codeOk(id: string, confirmHmac: string, at: string, log: ChangeLog) {
    return this.step(log, at, async (tx) =>
      done(
        await tx
          .updateTable(T)
          .set({ code_ok_at: at })
          .where("id", "=", id)
          .where("confirm_hmac", "=", confirmHmac)
          .where("closed_at", "is", null)
          .where("applied_at", "is", null)
          .where("code_ok_at", "is", null)
          .where("expires_at", ">", at)
          .executeTakeFirst(),
      ),
    );
  }

  approve(id: string, o: { by: string; at: string }, log: ChangeLog) {
    return this.step(log, o.at, async (tx) => {
      const r = await tx.selectFrom(T).select(["requested_by", "requested_at"]).where("id", "=", id).executeTakeFirst();
      if (!r) return false;
      // #2142: оба сотрудника — с этим правом и в списке не меньше суток до начала. Строки держим до конца шага: права не сменят посередине
      const staff = await tx
        .selectFrom("staff")
        .select("id")
        .where("id", "in", [r.requested_by, o.by])
        .where("active", "=", true)
        .where("role", "in", [...EMAIL_CHANGE_ROLES])
        .where("updated_at", "<=", new Date(Date.parse(r.requested_at) - SETTLED_HOURS * 3600_000).toISOString())
        .forShare()
        .execute();
      if (staff.length !== 2) return false;
      return done(
        await tx
          .updateTable(T)
          .set({ approved_by: o.by, approved_at: o.at })
          .where("id", "=", id)
          .where("closed_at", "is", null)
          .where("applied_at", "is", null)
          .where("approved_at", "is", null)
          .where("code_ok_at", "is not", null)
          .where("requested_by", "<>", o.by)
          .where("expires_at", ">", o.at)
          .executeTakeFirst(),
      );
    });
  }

  close(id: string, o: { at: string; reason: ChangeClose }, log: ChangeLog) {
    return this.step(log, o.at, async (tx) =>
      done(
        await tx
          .updateTable(T)
          .set({ closed_at: o.at, close_reason: o.reason })
          .where("id", "=", id)
          .where("closed_at", "is", null)
          .where("applied_at", "is", null)
          .executeTakeFirst(),
      ),
    );
  }

  async due(now: string, limit: number) {
    return (await tagged(() =>
      this.db
        .selectFrom(T)
        .select(COLS)
        .where("closed_at", "is", null)
        .where("applied_at", "is", null)
        .where((eb) => eb.or([eb("expires_at", "<=", now), eb.and([eb("approved_at", "is not", null), eb("not_before", "<=", now)])]))
        .orderBy("not_before", "asc")
        .limit(limit)
        .execute(),
    )) as ChangeRow[];
  }

  async apply(id: string, at: string, log: ChangeLog): Promise<"ok" | "taken" | "changed" | "gone"> {
    try {
      return await withTx(this.db, async (tx) => {
        await journal(tx, log, at);
        // Первым — сама заявка: «Это не я» меняет ту же строку, так что одновременно победит кто-то один
        const r = await tx
          .updateTable(T)
          .set({ applied_at: at })
          .where("id", "=", id)
          .where("closed_at", "is", null)
          .where("applied_at", "is", null)
          .where("code_ok_at", "is not", null)
          .where("approved_at", "is not", null)
          .where("old_notice", "<>", "pending")
          .where("not_before", "<=", at)
          .where("expires_at", ">", at)
          .returning(["account_id", "old_email_hmac", "new_email_hmac", "new_email_enc", "requested_by", "approved_by"])
          .executeTakeFirst();
        if (!r) throw new Stop("gone");
        // Оба сотрудника всё ещё с этим правом: выключенный сотрудник ничего не меняет и задним числом
        const staff = await tx
          .selectFrom("staff")
          .select("id")
          .where("id", "in", [r.requested_by, r.approved_by ?? r.requested_by])
          .where("active", "=", true)
          .where("role", "in", [...EMAIL_CHANGE_ROLES])
          .execute();
        if (staff.length !== 2) throw new Stop("changed");
        const theirs = await tx.selectFrom("staff").select("id").where("email_hmac", "in", [r.old_email_hmac, r.new_email_hmac]).executeTakeFirst();
        if (theirs) throw new Stop("changed");
        const acc = await tx
          .updateTable("accounts")
          .set({ email_hmac: r.new_email_hmac, email_enc: r.new_email_enc, email_bounced_at: null, google_sub_hmac: null })
          .where("id", "=", r.account_id)
          .where("email_hmac", "=", r.old_email_hmac)
          .where("deleted_at", "is", null)
          .executeTakeFirst();
        if (!done(acc)) throw new Stop("changed");
        await tx.updateTable("auth_sessions").set({ revoked_at: at }).where("account_id", "=", r.account_id).where("revoked_at", "is", null).execute();
        await tx.updateTable("email_changes").set({ used_at: at }).where("account_id", "=", r.account_id).where("used_at", "is", null).execute();
        return "ok" as const;
      });
    } catch (e) {
      if (e instanceof Stop) return e.result;
      if (isUnique(e)) return "taken"; // новый адрес за эти сутки стал чьим-то: всё откатилось
      throw new Error(`${T}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
    }
  }

  // Счётчик попыток с одного адреса — в auth_rate, как у входа (ключ — HMAC, чистит auth.cleanup)
  async addIp(hmac: string, at: string) {
    await tagged(() => this.db.insertInto("auth_rate").values({ scope: "verify_ip", key_hash: hmac, created_at: at }).execute());
  }
  async countIp(hmac: string, since: string) {
    const r = await tagged(() =>
      this.db.selectFrom("auth_rate").select((eb) => eb.fn.countAll<number>().as("n")).where("scope", "=", "verify_ip").where("key_hash", "=", hmac).where("created_at", ">", since).executeTakeFirst(),
    );
    return Number(r?.n ?? 0);
  }
}
