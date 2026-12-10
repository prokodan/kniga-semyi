// S1б: хранилище входа — интерфейс и память (тесты, локально). Kysely-адаптер — lib/db/auth/sql.ts (новая область сразу
// на Kysely, docs/REPOSITORY.md). Один контрактный тест на оба — lib/db/auth/store.test.ts.
// Время — ISO-строки (как у Kysely-слоя: timestamptz → ISO UTC).
import { randomUUID } from "node:crypto";
import type { RateScope } from "./core";
import type { FamilyRole } from "./roles";

export interface CodeRow {
  id: string;
  email_hmac: string;
  code_hmac: string;
  challenge_hmac: string;
  purpose: "login" | "claim" | "reauth";
  family_id: string | null;
  attempts: number;
  created_at: string;
  expires_at: string;
  used_at: string | null;
}

export interface AccountRow {
  id: string;
  email_hmac: string;
  email_enc: string;
  created_at: string;
  last_login_at: string | null;
}

export interface SessionRow {
  id: string;
  account_id: string;
  device: string | null;
  created_at: string;
  last_seen_at: string | null;
  reauth_at: string | null;
  expires_at: string;
  max_expires_at: string;
  revoked_at: string | null;
}

export interface FamilyBrief {
  id: string;
  contact: string | null;
  created_at: string;
  owner_claimed_at: string | null;
}

export interface MyFamily {
  family_id: string;
  name: string;
  role: FamilyRole;
  created_at: string;
}

export interface AuthStore {
  rateTimes(scope: RateScope, keyHash: string, since: string): Promise<string[]>;
  addRate(scope: RateScope, keyHash: string, at: string): Promise<void>;

  lastCode(emailHmac: string): Promise<CodeRow | null>;
  /** Новый код; прежние непогашенные коды этой почты гаснут (used_at = at). */
  insertCode(row: Omit<CodeRow, "id" | "attempts" | "used_at"> & { ip_hash: string | null }, at: string): Promise<void>;
  /** attempts + 1 (не выше 5); вернуть новое значение. Исчерпано — код гаснет. */
  bumpAttempt(id: string, at: string): Promise<number>;
  /** Погасить код; false — его уже погасили (гонка двух вкладок). */
  useCode(id: string, at: string): Promise<boolean>;

  accountByHmac(emailHmac: string): Promise<AccountRow | null>;
  accountById(id: string): Promise<AccountRow | null>;
  /** Создать аккаунт (гонка двух входов одной почтой — вернуть существующий). */
  createAccount(emailHmac: string, emailEnc: string, at: string): Promise<{ account: AccountRow; created: boolean }>;
  touchLogin(id: string, at: string): Promise<void>;

  insertSession(row: Omit<SessionRow, "id" | "revoked_at" | "last_seen_at"> & { token_hash: string }): Promise<string>;
  sessionByHash(tokenHash: string): Promise<SessionRow | null>;
  touchSession(id: string, lastSeenAt: string, expiresAt: string): Promise<void>;
  setReauth(id: string, at: string): Promise<void>;
  revokeSession(id: string, at: string): Promise<void>;

  familyBrief(familyId: string): Promise<FamilyBrief | null>;
  /** Владелец книги: аккаунт и шифртекст почты (для маски в баннере). */
  owner(familyId: string): Promise<{ account_id: string; email_hmac: string; email_enc: string } | null>;
  role(familyId: string, accountId: string): Promise<FamilyRole | null>;
  /**
   * Сделать владельцем — одной транзакцией: family_members (owner) + families.owner_claimed_at + access_log (claim).
   * taken — у книги уже есть владелец (частичный уникальный индекс).
   */
  claimOwner(familyId: string, accountId: string, at: string): Promise<"ok" | "taken">;
  myFamilies(accountId: string): Promise<MyFamily[]>;
}

/** Память процесса: тесты и локальный запуск без DATABASE_URL. Правила — те же, что в sql.ts. */
export class MemoryAuthStore implements AuthStore {
  rates: { scope: RateScope; key: string; at: string }[] = [];
  codes: (CodeRow & { ip_hash: string | null })[] = [];
  accounts: AccountRow[] = [];
  sessions: (SessionRow & { token_hash: string })[] = [];
  families = new Map<string, FamilyBrief & { name: string }>();
  members: { family_id: string; account_id: string; role: FamilyRole; created_at: string }[] = [];
  accessLog: { family_id: string; actor_id: string; action: string; at: string }[] = [];
  /** Локально без базы: семьи живут в памяти FamilyStore — берём оттуда при первом обращении. */
  constructor(private familySource?: (id: string) => Promise<{ id: string; name: string; contact: string | null; created_at: string } | null>) {}

  private async family(familyId: string) {
    if (!this.families.has(familyId) && this.familySource) {
      const f = await this.familySource(familyId);
      if (f) this.families.set(familyId, { ...f, owner_claimed_at: null });
    }
    return this.families.get(familyId);
  }

  async rateTimes(scope: RateScope, keyHash: string, since: string) {
    return this.rates.filter((r) => r.scope === scope && r.key === keyHash && r.at >= since).map((r) => r.at);
  }
  async addRate(scope: RateScope, keyHash: string, at: string) {
    this.rates.push({ scope, key: keyHash, at });
  }

  async lastCode(emailHmac: string) {
    const rows = this.codes.filter((c) => c.email_hmac === emailHmac).sort((a, b) => b.created_at.localeCompare(a.created_at));
    return rows[0] ? strip(rows[0]) : null;
  }
  async insertCode(row: Omit<CodeRow, "id" | "attempts" | "used_at"> & { ip_hash: string | null }, at: string) {
    for (const c of this.codes) if (c.email_hmac === row.email_hmac && !c.used_at) c.used_at = at;
    this.codes.push({ ...row, id: randomUUID(), attempts: 0, used_at: null });
  }
  async bumpAttempt(id: string, at: string) {
    const c = this.codes.find((x) => x.id === id);
    if (!c) return 5;
    c.attempts = Math.min(5, c.attempts + 1);
    if (c.attempts >= 5 && !c.used_at) c.used_at = at;
    return c.attempts;
  }
  async useCode(id: string, at: string) {
    const c = this.codes.find((x) => x.id === id);
    if (!c || c.used_at) return false;
    c.used_at = at;
    return true;
  }

  async accountByHmac(emailHmac: string) {
    return this.accounts.find((a) => a.email_hmac === emailHmac) ?? null;
  }
  async accountById(id: string) {
    return this.accounts.find((a) => a.id === id) ?? null;
  }
  async createAccount(emailHmac: string, emailEnc: string, at: string) {
    const existing = await this.accountByHmac(emailHmac);
    if (existing) return { account: existing, created: false };
    const account = { id: randomUUID(), email_hmac: emailHmac, email_enc: emailEnc, created_at: at, last_login_at: null };
    this.accounts.push(account);
    return { account, created: true };
  }
  async touchLogin(id: string, at: string) {
    const a = this.accounts.find((x) => x.id === id);
    if (a) a.last_login_at = at;
  }

  async insertSession(row: Omit<SessionRow, "id" | "revoked_at" | "last_seen_at"> & { token_hash: string }) {
    const id = randomUUID();
    this.sessions.push({ ...row, id, revoked_at: null, last_seen_at: null });
    return id;
  }
  async sessionByHash(tokenHash: string) {
    const s = this.sessions.find((x) => x.token_hash === tokenHash);
    if (!s) return null;
    return { id: s.id, account_id: s.account_id, device: s.device, created_at: s.created_at, last_seen_at: s.last_seen_at, reauth_at: s.reauth_at, expires_at: s.expires_at, max_expires_at: s.max_expires_at, revoked_at: s.revoked_at };
  }
  async touchSession(id: string, lastSeenAt: string, expiresAt: string) {
    const s = this.sessions.find((x) => x.id === id);
    if (s) Object.assign(s, { last_seen_at: lastSeenAt, expires_at: expiresAt });
  }
  async setReauth(id: string, at: string) {
    const s = this.sessions.find((x) => x.id === id);
    if (s) s.reauth_at = at;
  }
  async revokeSession(id: string, at: string) {
    const s = this.sessions.find((x) => x.id === id);
    if (s && !s.revoked_at) s.revoked_at = at;
  }

  async familyBrief(familyId: string) {
    const f = await this.family(familyId);
    return f ? { id: f.id, contact: f.contact, created_at: f.created_at, owner_claimed_at: f.owner_claimed_at } : null;
  }
  async owner(familyId: string) {
    const m = this.members.find((x) => x.family_id === familyId && x.role === "owner");
    const a = m ? this.accounts.find((x) => x.id === m.account_id) : undefined;
    return a ? { account_id: a.id, email_hmac: a.email_hmac, email_enc: a.email_enc } : null;
  }
  async role(familyId: string, accountId: string) {
    return this.members.find((x) => x.family_id === familyId && x.account_id === accountId)?.role ?? null;
  }
  async claimOwner(familyId: string, accountId: string, at: string) {
    if (this.members.some((x) => x.family_id === familyId && x.role === "owner")) return "taken" as const;
    const f = await this.family(familyId);
    if (!f) throw new Error("families: нет семьи");
    const mine = this.members.find((x) => x.family_id === familyId && x.account_id === accountId);
    if (mine) mine.role = "owner";
    else this.members.push({ family_id: familyId, account_id: accountId, role: "owner", created_at: at });
    f.owner_claimed_at = at;
    this.accessLog.push({ family_id: familyId, actor_id: accountId, action: "claim", at });
    return "ok" as const;
  }
  async myFamilies(accountId: string) {
    return this.members
      .filter((m) => m.account_id === accountId && this.families.has(m.family_id))
      .map((m) => ({ family_id: m.family_id, name: this.families.get(m.family_id)!.name, role: m.role, created_at: m.created_at }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
}

function strip(c: CodeRow): CodeRow {
  return {
    id: c.id,
    email_hmac: c.email_hmac,
    code_hmac: c.code_hmac,
    challenge_hmac: c.challenge_hmac,
    purpose: c.purpose,
    family_id: c.family_id,
    attempts: c.attempts,
    created_at: c.created_at,
    expires_at: c.expires_at,
    used_at: c.used_at,
  };
}
