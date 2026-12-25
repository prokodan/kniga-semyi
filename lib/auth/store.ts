// S1б: хранилище входа — интерфейс и память (тесты, локально). Kysely-адаптер — lib/db/auth/sql.ts (новая область сразу
// на Kysely, docs/REPOSITORY.md). Один контрактный тест на оба — lib/db/auth/store.test.ts.
// Время — ISO-строки (как у Kysely-слоя: timestamptz → ISO UTC).
import { randomUUID } from "node:crypto";
import type { RateScope } from "./core";
import type { FamilyRole, InviteRole } from "./roles";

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
  /** Т7а (#1036): почта не принимает письма (SMTP 5xx на адрес) — с какого момента; null / нет — принимает. */
  email_bounced_at?: string | null;
  /** А-шапка (#1663, флаг account_nav): имя из «Настроек» шифртекстом (AAD — nameAad(id)); null / нет — не задано. */
  name_enc?: string | null;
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

/** S1в (#978): заявка на смену почты — два кода (на прежний и на новый адрес) и шифртекст нового адреса. */
export interface EmailChangeRow {
  id: string;
  account_id: string;
  /** Сессия, которая просила смену: подтвердить может только она. */
  session_id: string;
  new_email_hmac: string;
  new_email_enc: string;
  old_code_hmac: string;
  new_code_hmac: string;
  attempts: number;
  created_at: string;
  expires_at: string;
  used_at: string | null;
}

/** S1в (#975): сколько строк убрала одна порция чистки. */
export interface PurgeCounts {
  codes: number;
  rate: number;
  sessions: number;
  changes: number;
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

/** Т9 (#1080): участник книги — для карточки «Участники» (почта — только шифртекстом, маску строит сервис). */
export interface MemberRow {
  account_id: string;
  role: FamilyRole;
  email_hmac: string;
  email_enc: string;
  created_at: string;
}

/** Т9 (#1080): приглашение соавтора — почта HMAC + шифртекст, код — HMAC. */
export interface InviteRow {
  id: string;
  family_id: string;
  email_hmac: string;
  email_enc: string;
  code_hmac: string;
  /** Т10: editor — соавтор, viewer — читатель (check в миграции 20261212100000). */
  role: InviteRole;
  invited_by: string | null;
  attempts: number;
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
}

export type AcceptOutcome = "ok" | "already" | "gone";

/**
 * А2 (#1667, флаг account_nav): передача владения книгой — от владельца соавтору; подтверждает получатель по ссылке из письма
 * (в базе — только HMAC ссылки). Открыта — пока не подтверждена, не отменена и срок (7 дней) не вышел.
 */
export interface OwnerTransferRow {
  id: string;
  family_id: string;
  from_account: string;
  to_account: string;
  token_hmac: string;
  created_at: string;
  expires_at: string;
  confirmed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: TransferCancelReason | null;
}

/** owner — отменил владелец; expired — 7 дней без подтверждения; replaced — владелец начал новую; gone — получатель больше не соавтор. */
export type TransferCancelReason = "owner" | "expired" | "replaced" | "gone";

/** Итог подтверждения передачи: not_owner — отправитель уже не владелец; not_member — получатель уже не соавтор книги. */
export type FinishTransferOutcome = "ok" | "gone" | "expired" | "not_owner" | "not_member";

/** Короткий id для журнала (первые 8 знаков uuid): журнал сотрудников — без почты и имён. */
export const shortId = (id: string) => id.replace(/-/g, "").slice(0, 8);

/** А2 (#1667): удаление аккаунта — итог и книги, из которых аккаунт вышел (для писем и отчёта; почты здесь нет). */
export type DeleteAccountOutcome = { kind: "ok"; left: { familyId: string; role: FamilyRole }[] } | { kind: "owner" } | { kind: "gone" };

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
  /** Вход по коду: last_login_at; почта доказала, что принимает письма, — пометка «не принимает» снимается (#1036). */
  /**
   * Вход прошёл: last_login_at. mailbox (по умолчанию да) — вход подтвердил ящик (верный код): снять «почта не принимает
   * письма» и (А6-2) объединение книг после переезда. S1г: вход через Google ящик не подтверждает — mailbox: false.
   */
  touchLogin(id: string, at: string, o?: { mailbox?: boolean }): Promise<void>;
  /** S1г: вход не кодом (Google) — строка access_log `login_<method>` (actor — id аккаунта, семьи нет, хэш IP; без почты). */
  logLogin(i: { accountId: string; method: "google"; ipHash: string; at: string }): Promise<void>;
  /**
   * Т14 (#1171): HMAC Google-аккаунта, который подтвердил ящик этого аккаунта кодом (почта не на Google); нет — null.
   * Смена почты (finishEmailChange) отметку гасит.
   */
  googleSubject(accountId: string): Promise<string | null>;
  /** Т14 (#1171): запомнить (или погасить — null) Google-аккаунт, подтвердивший ящик кодом. */
  setGoogleSubject(accountId: string, subHmac: string | null): Promise<void>;
  /** А-шапка (#1663): имя аккаунта шифртекстом (null — стереть). Удалённый аккаунт не трогается. */
  setName(accountId: string, nameEnc: string | null): Promise<void>;
  /**
   * А-шапка (#1663): удалить аккаунт насовсем — строка accounts и всё, что на неё ссылается (сессии, участие в книгах, личные
   * ссылки участника, заявки на смену почты, передачи владения — каскадом). «owner» — аккаунт владеет книгой: не удаляем (книга
   * осталась бы без владельца, а ссылка семьи снова получила бы оплату — Р7). «gone» — аккаунта уже нет.
   * А2 (#1667, решение Данила 20.12) — той же транзакцией: участие в каждой чужой книге снимается записью «member_leave» в журнал
   * книги; заказы остаются у книг обезличенно (orders.account_id = null); в журнал — «account_delete» (без семьи, почты и имени,
   * в resource — короткий id и число книг).
   */
  deleteAccount(accountId: string, at: string): Promise<DeleteAccountOutcome>;
  /**
   * Т7а (#1036): почта с этим HMAC не принимает письма (at — пометить, если ещё не помечена) или снова принимает (null — снять).
   * Аккаунта с такой почтой нет — ничего.
   */
  setEmailBounced(emailHmac: string, at: string | null): Promise<void>;
  /** Т7а (#1036): помечена ли почта с этим HMAC как «не принимает письма». */
  emailBounced(emailHmac: string): Promise<boolean>;

  insertSession(row: Omit<SessionRow, "id" | "revoked_at" | "last_seen_at"> & { token_hash: string }): Promise<string>;
  sessionByHash(tokenHash: string): Promise<SessionRow | null>;
  touchSession(id: string, lastSeenAt: string, expiresAt: string): Promise<void>;
  setReauth(id: string, at: string): Promise<void>;
  revokeSession(id: string, at: string): Promise<void>;
  /** S1в (#978): действующие сессии аккаунта (не отозваны, не истекли), свежие сверху, до 20. */
  listSessions(accountId: string, now: string): Promise<SessionRow[]>;
  /** Отозвать сессию аккаунта по id; false — такой сессии у него нет или она уже отозвана (чужую не трогаем). */
  revokeOne(accountId: string, sessionId: string, at: string): Promise<boolean>;
  /** Отозвать все действующие сессии аккаунта (кроме exceptId); вернуть сколько. */
  revokeAll(accountId: string, at: string, exceptId?: string | null): Promise<number>;

  /** S1в (#978): открытая (не использованная) заявка на смену почты аккаунта — последняя. */
  openEmailChange(accountId: string): Promise<EmailChangeRow | null>;
  /** Новая заявка; прежняя открытая заявка этого аккаунта гаснет (used_at = at). */
  insertEmailChange(row: Omit<EmailChangeRow, "attempts" | "used_at">, at: string): Promise<void>;
  /** attempts + 1 (не выше 5); исчерпано — заявка гаснет. Вернуть новое значение. */
  bumpEmailChange(id: string, at: string): Promise<number>;
  /**
   * Применить смену одной транзакцией: заявка погашена, у аккаунта новая почта (email_hmac / email_enc), все сессии, кроме
   * exceptSessionId, отозваны. taken — новый адрес уже у другого аккаунта (заявка гаснет); gone — заявку уже погасили (гонка).
   */
  finishEmailChange(id: string, o: { accountId: string; newHmac: string; newEnc: string; exceptSessionId: string; at: string }): Promise<"ok" | "taken" | "gone">;

  /**
   * S1в (#975): одна порция чистки, не больше limit строк из каждой таблицы. Убирает: коды и события лимитов старше olderThan
   * (сутки: самое длинное окно лимита — сутки), заявки на смену почты старше olderThan, сессии с истёкшим expires_at /
   * max_expires_at и отозванные раньше revokedBefore. Идемпотентно.
   */
  purge(o: { now: string; olderThan: string; revokedBefore: string; limit: number }): Promise<PurgeCounts>;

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

  // ── Т9 (#1080): участники и приглашения соавторов ──
  /** Участники книги (владелец первым, потом по дате). */
  familyMembers(familyId: string): Promise<MemberRow[]>;
  /** Действующие приглашения книги (не приняты, не отозваны, срок не вышел), новые сверху. */
  openInvites(familyId: string, now: string): Promise<InviteRow[]>;
  /** Действующие приглашения на эту почту (во всех книгах). */
  openInvitesFor(emailHmac: string, now: string): Promise<InviteRow[]>;
  /** Приглашение этой почты, которое уже приняли этим кодом (#1973), или null. */
  acceptedInvite(emailHmac: string, codeHmac: string): Promise<InviteRow | null>;
  /**
   * Новое приглашение; прежние открытые приглашения той же почты в эту книгу гаснут (revoked_at = at). Т10 (#1099): в той же
   * транзакции — запись «invite» в журнал доступа (кто, роль приглашённого; почты и кода в журнале нет).
   */
  insertInvite(row: Omit<InviteRow, "attempts" | "accepted_at" | "revoked_at">, at: string): Promise<void>;
  /** Неверный код: attempts + 1 у всех открытых приглашений почты; 5 — приглашение гаснет. Вернуть наибольшее attempts. */
  bumpInvites(emailHmac: string, at: string): Promise<number>;
  /**
   * Принять одной транзакцией: приглашение погашено (accepted_at, accepted_by) и аккаунт — участник с ролью приглашения.
   * already — аккаунт уже участник книги (роль не меняем, приглашение гаснет); gone — приглашение уже принято / отозвано.
   * Т10: принятие — запись «invite_accept» в журнал доступа (той же транзакцией).
   */
  acceptInvite(id: string, accountId: string, at: string): Promise<AcceptOutcome>;
  /** Отозвать приглашение книги (by — кто отозвал, для журнала); false — его нет или оно уже не действует. */
  revokeInvite(familyId: string, id: string, at: string, by: string): Promise<boolean>;
  /**
   * Убрать участника (не владельца); false — такого участника нет или это владелец. by — кто убирает (для журнала: «member_remove»,
   * а если участник вышел сам — «member_leave»). Права (только владелец снимает соавтора) проверяет AuthService.removeMember.
   */
  removeMember(familyId: string, accountId: string, at: string, by: string): Promise<boolean>;
  /**
   * А5-2 (#1112): сменить роль участника (не владельца) соавтор ↔ читатель; false — такого участника нет или это владелец.
   * Той же транзакцией — запись «member_role» в журнал доступа (resource «role:<было>-><стало>»). Права (только владелец)
   * проверяет AuthService.setMemberRole.
   */
  setMemberRole(familyId: string, accountId: string, role: InviteRole, at: string, by: string): Promise<boolean>;

  // ── А2 (#1667, флаг account_nav): передача владения ──
  /** Последняя не подтверждённая и не отменённая передача книги (срок мог выйти — это решает сервис). */
  openTransfer(familyId: string): Promise<OwnerTransferRow | null>;
  /** Передача по HMAC ссылки из письма (любая — открытая, подтверждённая, отменённая). */
  transferByToken(tokenHmac: string): Promise<OwnerTransferRow | null>;
  /**
   * Новая передача; прежняя открытая передача книги гаснет (cancelled_at, «replaced»). Той же транзакцией — запись
   * «owner_transfer_ask» в журнал книги (actor — владелец, resource — «to:<короткий id>»).
   */
  insertTransfer(row: Omit<OwnerTransferRow, "confirmed_at" | "cancelled_at" | "cancel_reason">, at: string): Promise<void>;
  /**
   * Отменить открытую передачу; false — её уже подтвердили или отменили. Журнал — «owner_transfer_cancel» (actor — by, resource
   * «to:<короткий id>;<причина>»).
   */
  cancelTransfer(id: string, reason: TransferCancelReason, at: string, by: string): Promise<boolean>;
  /**
   * Подтвердить одной транзакцией: передача открыта и срок не вышел, отправитель всё ещё владелец, получатель — участник книги →
   * отправитель — соавтор (editor), получатель — владелец, передача подтверждена, в журнал — «owner_transfer» (actor — получатель,
   * resource «from:<id>-to:<id>», короткие id). Иначе — ничего не меняется (причина в ответе; not_owner / not_member — передача гаснет).
   */
  finishTransfer(id: string, at: string): Promise<FinishTransferOutcome>;
  /**
   * #1670: отменить открытые передачи, у которых вышел срок (expires_at ≤ at), — не больше limit за вызов; сколько отменено. Журнал —
   * как при отмене по обращению: «owner_transfer_cancel» (actor — кто передавал, resource «to:<короткий id>;expired»), той же
   * транзакцией. Повтор уже отменённое не трогает и второй записи в журнал не пишет.
   */
  expireTransfers(o: { at: string; limit: number }): Promise<number>;
}

/** Память процесса: тесты и локальный запуск без DATABASE_URL. Правила — те же, что в sql.ts. */
export class MemoryAuthStore implements AuthStore {
  rates: { scope: RateScope; key: string; at: string }[] = [];
  codes: (CodeRow & { ip_hash: string | null })[] = [];
  accounts: AccountRow[] = [];
  sessions: (SessionRow & { token_hash: string })[] = [];
  changes: EmailChangeRow[] = [];
  families = new Map<string, FamilyBrief & { name: string }>();
  members: { family_id: string; account_id: string; role: FamilyRole; created_at: string }[] = [];
  invites: InviteRow[] = [];
  accessLog: { family_id: string | null; actor_id: string; action: string; resource?: string; ip_hash?: string; at: string }[] = [];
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
  async touchLogin(id: string, at: string, o: { mailbox?: boolean } = {}) {
    const a = this.accounts.find((x) => x.id === id);
    if (a) Object.assign(a, o.mailbox === false ? { last_login_at: at } : { last_login_at: at, email_bounced_at: null });
  }
  async logLogin(i: { accountId: string; method: "google"; ipHash: string; at: string }) {
    this.accessLog.push({ family_id: null, actor_id: i.accountId, action: `login_${i.method}`, ip_hash: i.ipHash, at: i.at });
  }
  googleSubjects = new Map<string, string>();
  async googleSubject(accountId: string) {
    return this.googleSubjects.get(accountId) ?? null;
  }
  async setGoogleSubject(accountId: string, subHmac: string | null) {
    if (subHmac === null) this.googleSubjects.delete(accountId);
    else if (this.accounts.some((a) => a.id === accountId)) this.googleSubjects.set(accountId, subHmac);
  }
  async setEmailBounced(emailHmac: string, at: string | null) {
    const a = this.accounts.find((x) => x.email_hmac === emailHmac);
    if (!a) return;
    if (at === null) a.email_bounced_at = null;
    else a.email_bounced_at ??= at;
  }
  async emailBounced(emailHmac: string) {
    return Boolean(this.accounts.find((x) => x.email_hmac === emailHmac)?.email_bounced_at);
  }
  async setName(accountId: string, nameEnc: string | null) {
    const a = this.accounts.find((x) => x.id === accountId);
    if (a) a.name_enc = nameEnc;
  }
  async deleteAccount(accountId: string, at: string): Promise<DeleteAccountOutcome> {
    if (!this.accounts.some((x) => x.id === accountId)) return { kind: "gone" };
    if (this.members.some((m) => m.account_id === accountId && m.role === "owner")) return { kind: "owner" };
    const left = this.members.filter((m) => m.account_id === accountId).map((m) => ({ familyId: m.family_id, role: m.role }));
    for (const l of left) this.accessLog.push({ family_id: l.familyId, actor_id: accountId, action: "member_leave", resource: `member:${l.role}`, at });
    this.accessLog.push({ family_id: null, actor_id: accountId, action: "account_delete", resource: `account:${shortId(accountId)};books:${left.length}`, at });
    this.members = this.members.filter((m) => m.account_id !== accountId);
    this.sessions = this.sessions.filter((x) => x.account_id !== accountId);
    this.changes = this.changes.filter((c) => c.account_id !== accountId);
    this.transfers = this.transfers.filter((x) => x.from_account !== accountId && x.to_account !== accountId);
    this.accounts = this.accounts.filter((x) => x.id !== accountId);
    return { kind: "ok", left };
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

  async listSessions(accountId: string, now: string) {
    return this.sessions
      .filter((s) => s.account_id === accountId && !s.revoked_at && s.expires_at > now && s.max_expires_at > now)
      .sort((a, b) => (b.last_seen_at ?? b.created_at).localeCompare(a.last_seen_at ?? a.created_at))
      .slice(0, 20)
      .map(({ token_hash: _hash, ...row }) => row);
  }
  async revokeOne(accountId: string, sessionId: string, at: string) {
    const s = this.sessions.find((x) => x.id === sessionId && x.account_id === accountId && !x.revoked_at);
    if (!s) return false;
    s.revoked_at = at;
    return true;
  }
  async revokeAll(accountId: string, at: string, exceptId?: string | null) {
    let n = 0;
    for (const s of this.sessions) {
      if (s.account_id === accountId && !s.revoked_at && s.id !== exceptId) {
        s.revoked_at = at;
        n++;
      }
    }
    return n;
  }

  async openEmailChange(accountId: string) {
    const rows = this.changes.filter((c) => c.account_id === accountId && !c.used_at).sort((a, b) => b.created_at.localeCompare(a.created_at));
    return rows[0] ? { ...rows[0] } : null;
  }
  async insertEmailChange(row: Omit<EmailChangeRow, "attempts" | "used_at">, at: string) {
    for (const c of this.changes) if (c.account_id === row.account_id && !c.used_at) c.used_at = at;
    this.changes.push({ ...row, attempts: 0, used_at: null });
  }
  async bumpEmailChange(id: string, at: string) {
    const c = this.changes.find((x) => x.id === id);
    if (!c) return 5;
    c.attempts = Math.min(5, c.attempts + 1);
    if (c.attempts >= 5 && !c.used_at) c.used_at = at;
    return c.attempts;
  }
  async finishEmailChange(id: string, o: { accountId: string; newHmac: string; newEnc: string; exceptSessionId: string; at: string }) {
    const c = this.changes.find((x) => x.id === id);
    if (!c || c.used_at) return "gone" as const;
    c.used_at = o.at;
    if (this.accounts.some((a) => a.email_hmac === o.newHmac && a.id !== o.accountId)) return "taken" as const;
    const a = this.accounts.find((x) => x.id === o.accountId);
    if (!a) return "gone" as const;
    a.email_hmac = o.newHmac;
    a.email_enc = o.newEnc;
    a.email_bounced_at = null;
    this.googleSubjects.delete(o.accountId); // Т14: новый ящик — Google подтверждает заново
    await this.revokeAll(o.accountId, o.at, o.exceptSessionId);
    return "ok" as const;
  }

  async purge(o: { now: string; olderThan: string; revokedBefore: string; limit: number }): Promise<PurgeCounts> {
    const take = <T>(rows: T[], bad: (r: T) => boolean): { keep: T[]; n: number } => {
      let n = 0;
      const keep = rows.filter((r) => {
        if (n < o.limit && bad(r)) {
          n++;
          return false;
        }
        return true;
      });
      return { keep, n };
    };
    const codes = take(this.codes, (c) => c.created_at < o.olderThan);
    this.codes = codes.keep;
    const rate = take(this.rates, (r) => r.at < o.olderThan);
    this.rates = rate.keep;
    const sessions = take(this.sessions, (s) => s.expires_at < o.now || s.max_expires_at < o.now || (s.revoked_at !== null && s.revoked_at < o.revokedBefore));
    this.sessions = sessions.keep;
    const alive = new Set(this.sessions.map((s) => s.id)); // заявка уходит вместе с сессией (в базе — on delete cascade)
    this.changes = this.changes.filter((c) => alive.has(c.session_id));
    const changes = take(this.changes, (c) => c.created_at < o.olderThan);
    this.changes = changes.keep;
    return { codes: codes.n, rate: rate.n, sessions: sessions.n, changes: changes.n };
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

  async familyMembers(familyId: string) {
    const rank = (r: FamilyRole) => (r === "owner" ? 0 : 1);
    return this.members
      .filter((m) => m.family_id === familyId)
      .flatMap((m) => {
        const a = this.accounts.find((x) => x.id === m.account_id);
        return a ? [{ account_id: a.id, role: m.role, email_hmac: a.email_hmac, email_enc: a.email_enc, created_at: m.created_at }] : [];
      })
      .sort((a, b) => rank(a.role) - rank(b.role) || a.created_at.localeCompare(b.created_at));
  }
  private open(i: InviteRow, now: string) {
    return !i.accepted_at && !i.revoked_at && i.expires_at > now;
  }
  async openInvites(familyId: string, now: string) {
    return this.invites
      .filter((i) => i.family_id === familyId && this.open(i, now))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((i) => ({ ...i }));
  }
  async openInvitesFor(emailHmac: string, now: string) {
    return this.invites.filter((i) => i.email_hmac === emailHmac && this.open(i, now)).map((i) => ({ ...i }));
  }
  async acceptedInvite(emailHmac: string, codeHmac: string) {
    const i = this.invites.find((x) => x.email_hmac === emailHmac && x.code_hmac === codeHmac && x.accepted_at);
    return i ? { ...i } : null;
  }
  async insertInvite(row: Omit<InviteRow, "attempts" | "accepted_at" | "revoked_at">, at: string) {
    for (const i of this.invites) if (i.family_id === row.family_id && i.email_hmac === row.email_hmac && !i.accepted_at && !i.revoked_at) i.revoked_at = at;
    this.invites.push({ ...row, attempts: 0, accepted_at: null, revoked_at: null });
    if (row.invited_by) this.accessLog.push({ family_id: row.family_id, actor_id: row.invited_by, action: "invite", resource: `invite:${row.role}`, at });
  }
  async bumpInvites(emailHmac: string, at: string) {
    let max = 0;
    for (const i of this.invites) {
      if (i.email_hmac !== emailHmac || i.accepted_at || i.revoked_at) continue;
      i.attempts = Math.min(5, i.attempts + 1);
      if (i.attempts >= 5) i.revoked_at = at;
      max = Math.max(max, i.attempts);
    }
    return max;
  }
  async acceptInvite(id: string, accountId: string, at: string) {
    const i = this.invites.find((x) => x.id === id);
    if (!i || i.accepted_at || i.revoked_at) return "gone" as const;
    i.accepted_at = at;
    if (this.members.some((m) => m.family_id === i.family_id && m.account_id === accountId)) return "already" as const;
    this.members.push({ family_id: i.family_id, account_id: accountId, role: i.role, created_at: at });
    await this.family(i.family_id);
    this.accessLog.push({ family_id: i.family_id, actor_id: accountId, action: "invite_accept", resource: `invite:${i.role}`, at });
    return "ok" as const;
  }
  async revokeInvite(familyId: string, id: string, at: string, by: string) {
    const i = this.invites.find((x) => x.id === id && x.family_id === familyId && !x.accepted_at && !x.revoked_at);
    if (!i) return false;
    i.revoked_at = at;
    this.accessLog.push({ family_id: familyId, actor_id: by, action: "invite_revoke", resource: `invite:${i.role}`, at });
    return true;
  }
  async removeMember(familyId: string, accountId: string, at: string, by: string) {
    const gone = this.members.find((m) => m.family_id === familyId && m.account_id === accountId && m.role !== "owner");
    if (!gone) return false;
    this.members = this.members.filter((m) => m !== gone);
    this.accessLog.push({ family_id: familyId, actor_id: by, action: by === accountId ? "member_leave" : "member_remove", resource: `member:${gone.role}`, at });
    return true;
  }
  async setMemberRole(familyId: string, accountId: string, role: InviteRole, at: string, by: string) {
    const m = this.members.find((x) => x.family_id === familyId && x.account_id === accountId && x.role !== "owner");
    if (!m) return false;
    if (m.role === role) return true; // уже такая — без записи в журнал
    this.accessLog.push({ family_id: familyId, actor_id: by, action: "member_role", resource: `role:${m.role}->${role}`, at });
    m.role = role;
    return true;
  }

  transfers: OwnerTransferRow[] = [];
  async openTransfer(familyId: string) {
    const rows = this.transfers.filter((x) => x.family_id === familyId && !x.confirmed_at && !x.cancelled_at).sort((a, b) => b.created_at.localeCompare(a.created_at));
    return rows[0] ? { ...rows[0] } : null;
  }
  async transferByToken(tokenHmac: string) {
    const r = this.transfers.find((x) => x.token_hmac === tokenHmac);
    return r ? { ...r } : null;
  }
  async insertTransfer(row: Omit<OwnerTransferRow, "confirmed_at" | "cancelled_at" | "cancel_reason">, at: string) {
    for (const x of this.transfers) {
      if (x.family_id === row.family_id && !x.confirmed_at && !x.cancelled_at) Object.assign(x, { cancelled_at: at, cancel_reason: "replaced" });
    }
    this.transfers.push({ ...row, confirmed_at: null, cancelled_at: null, cancel_reason: null });
    this.accessLog.push({ family_id: row.family_id, actor_id: row.from_account, action: "owner_transfer_ask", resource: `to:${shortId(row.to_account)}`, at });
  }
  async cancelTransfer(id: string, reason: TransferCancelReason, at: string, by: string) {
    const x = this.transfers.find((r) => r.id === id && !r.confirmed_at && !r.cancelled_at);
    if (!x) return false;
    Object.assign(x, { cancelled_at: at, cancel_reason: reason });
    this.accessLog.push({ family_id: x.family_id, actor_id: by, action: "owner_transfer_cancel", resource: `to:${shortId(x.to_account)};${reason}`, at });
    return true;
  }
  async finishTransfer(id: string, at: string): Promise<FinishTransferOutcome> {
    const x = this.transfers.find((r) => r.id === id);
    if (!x || x.confirmed_at || x.cancelled_at) return "gone";
    if (x.expires_at <= at) return "expired";
    const from = this.members.find((m) => m.family_id === x.family_id && m.account_id === x.from_account);
    const to = this.members.find((m) => m.family_id === x.family_id && m.account_id === x.to_account);
    if (!from || from.role !== "owner") {
      await this.cancelTransfer(x.id, "gone", at, x.to_account);
      return "not_owner";
    }
    if (!to || to.role !== "editor") {
      await this.cancelTransfer(x.id, "gone", at, x.to_account);
      return "not_member";
    }
    from.role = "editor";
    to.role = "owner";
    x.confirmed_at = at;
    this.accessLog.push({ family_id: x.family_id, actor_id: x.to_account, action: "owner_transfer", resource: `from:${shortId(x.from_account)}-to:${shortId(x.to_account)}`, at });
    return "ok";
  }
  async expireTransfers(o: { at: string; limit: number }) {
    const due = this.transfers.filter((x) => !x.confirmed_at && !x.cancelled_at && Date.parse(x.expires_at) <= Date.parse(o.at)).slice(0, o.limit);
    for (const x of due) await this.cancelTransfer(x.id, "expired", o.at, x.from_account);
    return due.length;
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
