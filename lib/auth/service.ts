// S1б: порт входа (AUTH.md §2–§4, решения Данила Р6–Р10) — код на почту, сессии, привязка владельца.
// Без окружения и server-only: хранилище, почта, ключи и часы приходят снаружи — тесты гоняют всё на MemoryAuthStore.
//
// Правила:
//  • код — 6 цифр, 10 минут, 5 попыток, повтор письма не раньше 60 с (новый код гасит прежний);
//  • лимиты: почта ≤ 5 кодов в час и ≤ 10 в сутки, IP ≤ 20 запросов кода и ≤ 30 проверок в час;
//  • код привязан к браузеру: challenge из httpOnly-cookie (в базе — HMAC), подсмотренный код в чужом браузере не входит;
//  • ответ на запрос кода не зависит от того, есть ли аккаунт («вход = регистрация»);
//  • сессия — 30 дней скользящая, предел 180 дней; верный код = «код ещё раз» на 10 минут (опасные действия);
//  • в базе нет почты и кода открытым текстом; в логах — только шаблон и короткий HMAC адреса (Т7а, #1039).
import { randomUUID } from "node:crypto";
import { sameSecret } from "@/lib/db/token-core";
import { MailError, type Mailer } from "@/lib/mail/port";
import {
  CODE_MAX_ATTEMPTS,
  CODE_TTL_MS,
  RESEND_AFTER_MS,
  changeCodeHmac,
  challengeHmac,
  cleanCode,
  codeHmac,
  emailHmac,
  emailInText,
  googleSubHmac,
  INVITE_MAX_ATTEMPTS,
  INVITE_TTL_MS,
  cleanInviteCode,
  formatInviteCode,
  inviteCodeHmac,
  ipHash,
  isEmail,
  maskEmail,
  newCode,
  newInviteCode,
  newSecret,
  normalizeEmail,
  rateCheck,
  rateWindowMs,
  rateKeyHmac,
  reauthFresh,
  sessionAlive,
  sessionHash,
  sessionTimes,
  slideSession,
  TRANSFER_TTL_MS,
  transferHmac,
  type RateScope,
} from "./core";
import type { AuthKeys } from "./config";
import { decryptField, emailAad, encryptField, nameAad } from "./crypto";
import { cleanDisplayName } from "@/lib/account/profile";
import { HANDOFF_SESSION_MAX_AGE_MS, HANDOFF_TTL_MS, handoffBinding, openHandoff, sealHandoff } from "./handoff";
import { claimDecision, INVITE_ROLES, isInviteRole, type ClaimVerdict, type FamilyRole, type InviteRole } from "./roles";
import type { AuthStore, FamilyBrief, FinishTransferOutcome, OwnerTransferRow } from "./store";

export type Purpose = "login" | "claim" | "reauth";

export type RequestResult =
  | { ok: true; challenge: string; resendAfterSec: number; shown?: string }
  | { ok: false; error: "invalid_email" }
  | { ok: false; error: "rate_limited"; retryAfterSec: number }
  | { ok: false; error: "no_family" }
  | { ok: false; error: "has_owner" }
  | { ok: false; error: "reserved"; hint: string | null }
  /** Письмо не ушло (S1в, SMTP): rejected — адрес отклонён насовсем, temporary — сервер не ответил, failed — письмо не принято. */
  | { ok: false; error: "mail_failed"; kind: "rejected" | "temporary" | "failed" };

export type ClaimOutcome = "claimed" | "already" | "has_owner" | "reserved" | "no_family";

export type VerifyResult =
  | {
      ok: true;
      accountId: string;
      isNew: boolean;
      /** Токен новой сессии — только в cookie, один раз; null — продлили текущую сессию (тот же аккаунт). */
      token: string | null;
      sessionId: string;
      expiresAt: string;
      purpose: Purpose;
      familyId: string | null;
      claim?: ClaimOutcome;
    }
  | { ok: false; error: "invalid" | "wrong" | "expired" | "locked"; left?: number }
  | { ok: false; error: "rate_limited"; retryAfterSec: number };

/** S1г: итог входа почтой, подтверждённой поставщиком (Google). token — как у VerifyResult (null — та же сессия). */
export type VerifiedSignIn =
  | { ok: true; accountId: string; isNew: boolean; token: string | null; sessionId: string; expiresAt: string; claim?: ClaimOutcome }
  | { ok: false; error: "invalid_email" }
  /**
   * Т14 (#1171): почта не на Google, и этот Google-аккаунт ещё не подтверждал ящик кодом — сессии нет, аккаунт не создан.
   * Дальше: код на почту (requestCode), после верного кода — confirmGoogle(accountId, subHash).
   */
  | { ok: false; error: "confirm_email"; subHash: string }
  | { ok: false; error: "rate_limited"; retryAfterSec: number };

/**
 * Т14 (#1171, решение Данила 12.12): насколько верить почте от поставщика.
 *  • "provider" — поставщик хозяин почты (Google: @gmail.com / @googlemail.com, аккаунт Workspace с claim hd) — вход без кода;
 *  • { subject } — почта не на Google: без кода, только если ЭТОТ Google-аккаунт (sub) уже подтвердил ящик кодом.
 */
export type VerifiedTrust = "provider" | { subject: string };

/** Сессия в списке «Мои сессии» (S1в, #978): без токена, IP и полного User-Agent — только метка устройства и даты. */
export interface SessionInfo {
  id: string;
  device: string | null;
  createdAt: string;
  lastSeenAt: string | null;
  current: boolean;
}

export type EmailChangeRequest =
  | { ok: true; resendAfterSec: number; shown?: { old?: string; new?: string } }
  | { ok: false; error: "invalid_email" | "same_email" }
  | { ok: false; error: "rate_limited"; retryAfterSec: number }
  | { ok: false; error: "mail_failed"; kind: "rejected" | "temporary" | "failed" };

export type EmailChangeResult =
  | { ok: true; masked: string }
  | { ok: false; error: "invalid" | "expired" | "locked" | "taken" }
  | { ok: false; error: "wrong"; left: number }
  | { ok: false; error: "rate_limited"; retryAfterSec: number };

/** Т9 (#1080): приглашение соавтора. shown — код на экране (только адаптер dev, не в Production). */
export type InviteResult =
  | { ok: true; masked: string; shown?: string }
  | { ok: false; error: "invalid_email" | "self" | "member" | "too_many" | "bad_role" }
  | { ok: false; error: "rate_limited"; retryAfterSec: number }
  | { ok: false; error: "mail_failed"; kind: "rejected" | "temporary" | "failed" };

export type AcceptInviteResult =
  | { ok: true; familyId: string; already: boolean; role: InviteRole }
  | { ok: false; error: "invalid" | "none" | "locked" }
  | { ok: false; error: "wrong"; left: number }
  | { ok: false; error: "rate_limited"; retryAfterSec: number };

/** Т9: участник книги для карточки «Участники» — роль и маска почты, без адреса. */
export interface Participant {
  accountId: string;
  role: FamilyRole;
  masked: string | null;
  me: boolean;
}

export interface PendingInvite {
  id: string;
  masked: string | null;
  /** Т10: кем приглашён — соавтор или читатель. */
  role: InviteRole;
  expiresAt: string;
}

/** Т10 (#1099): итог «снять доступ». owner_only — соавтора снимает только владелец; not_found — такого участника нет или это владелец. */
export type RemoveMemberResult = "ok" | "owner_only" | "not_found";

/**
 * А5-2 (#1112, флаг accounts_v1): итог «сменить роль участника». owner_only — меняет только владелец; not_found — такого участника
 * нет или это владелец (его роль меняет только поддержка); same — роль уже такая; bad_role — не «соавтор» и не «читатель».
 */
export type SetMemberRoleResult = "ok" | "owner_only" | "not_found" | "same" | "bad_role";

/** А2 (#1667): передача владения — начать. shown — ссылка на экране (только адаптер dev, не в Production). */
export type TransferRequest =
  | { ok: true; masked: string | null; expiresAt: string; shown?: string }
  | { ok: false; error: "need_reauth" | "owner_only" | "not_editor" | "self" | "rate_limited" }
  | { ok: false; error: "mail_failed"; kind: "rejected" | "temporary" | "failed" };

/** А2 (#1667): что видит получатель по ссылке из письма. */
export type TransferView =
  | { ok: true; familyId: string; fromMasked: string | null; expiresAt: string }
  | { ok: false; error: "gone" | "expired" | "done" | "other_account" };

/** А2 (#1667): открытая передача — для кабинета книги владельца. */
export interface OpenTransfer {
  id: string;
  toAccountId: string;
  toMasked: string | null;
  expiresAt: string;
}

export type ConfirmTransferResult = { ok: true; familyId: string } | { ok: false; error: Exclude<FinishTransferOutcome, "ok"> | "other_account" };

/** А2 (#1666): повторный чек — можно ли сейчас; order — тот же заказ раньше 10 минут, account — 5 в сутки. */
export type ReceiptRate = { ok: true } | { ok: false; scope: "order" | "account"; retryAfterSec: number };

/** Т9: сколько открытых приглашений может быть у книги одновременно. */
export const MAX_OPEN_INVITES = 10;

export interface CurrentSession {
  id: string;
  accountId: string;
  expiresAt: string;
  /** Последний код не старше 10 минут — можно опасные действия. */
  fresh: boolean;
}

export interface AuthServiceDeps {
  store: AuthStore;
  mailer: Mailer;
  keys: AuthKeys;
  now?: () => Date;
  /** HMAC почты плательщика книги (S1а: orders). Нет источника — null, правило Р8 идёт дальше по списку. */
  payerHmac?: (familyId: string) => Promise<string | null>;
  /** S4 (#1167): книга стала книгой аккаунта — подтолкнуть письмо «Книга создана». Ошибка не отменяет привязку. */
  afterOwnerClaimed?: (familyId: string) => void;
  /** Р5а (флаг rod_v1): у книги новый владелец — узнаёт её Род. Ошибка передачу не отменяет. */
  afterOwnerChanged?: (familyId: string) => Promise<unknown>;
}

export class AuthService {
  constructor(private d: AuthServiceDeps) {}

  private now() {
    return this.d.now?.() ?? new Date();
  }
  private get pepper() {
    return this.d.keys.pepper;
  }

  private async limited(scope: RateScope, key: string, now: Date) {
    const since = new Date(now.getTime() - rateWindowMs(scope)).toISOString();
    const times = (await this.d.store.rateTimes(scope, key, since)).map((t) => Date.parse(t));
    return rateCheck(scope, times, now.getTime());
  }

  /** Запросить код. Ответ одинаков для новой и знакомой почты. */
  /**
   * claimChecked (А2з, #1095 п. 3): claim для аккаунта этого региона, книга которого живёт в другой базе — книгу уже
   * проверил claimPrecheck там; здесь код без привязки к книге (family_id пусто), письмо — «привязка книги».
   */
  async requestCode(i: { email: string; purpose: Purpose; ip: string; familyId?: string | null; claimChecked?: boolean }): Promise<RequestResult> {
    const email = normalizeEmail(i.email ?? "");
    if (!isEmail(email)) return { ok: false, error: "invalid_email" };
    const now = this.now();
    const at = now.toISOString();
    const eh = emailHmac(this.pepper, email);
    const ih = ipHash(this.pepper, i.ip || "unknown");

    for (const [scope, key] of [
      ["code_ip", ih],
      ["code_email", eh],
    ] as const) {
      const r = await this.limited(scope, key, now);
      if (!r.ok) return { ok: false, error: "rate_limited", retryAfterSec: r.retryAfterSec };
    }
    const last = await this.d.store.lastCode(eh);
    if (last && !last.used_at && now.getTime() - Date.parse(last.created_at) < RESEND_AFTER_MS) {
      return { ok: false, error: "rate_limited", retryAfterSec: Math.ceil((Date.parse(last.created_at) + RESEND_AFTER_MS - now.getTime()) / 1000) };
    }

    let familyId: string | null = null;
    if (i.purpose === "claim" && !i.claimChecked) {
      if (!i.familyId) return { ok: false, error: "no_family" };
      const account = await this.d.store.accountByHmac(eh);
      const c = await this.checkClaim(i.familyId, eh, account?.id ?? null, now);
      if (c.kind === "no_family") return { ok: false, error: "no_family" };
      if (!c.verdict.ok) return c.verdict.reason === "has_owner" ? { ok: false, error: "has_owner" } : { ok: false, error: "reserved", hint: c.hint };
      familyId = i.familyId;
    }

    const code = newCode();
    const challenge = newSecret();
    await this.d.store.insertCode(
      {
        email_hmac: eh,
        code_hmac: codeHmac(this.pepper, eh, code),
        challenge_hmac: challengeHmac(this.pepper, challenge),
        purpose: i.purpose,
        family_id: familyId,
        created_at: at,
        expires_at: new Date(now.getTime() + CODE_TTL_MS).toISOString(),
        ip_hash: ih,
      },
      at,
    );
    await this.d.store.addRate("code_ip", ih, at);
    await this.d.store.addRate("code_email", eh, at);
    let sent;
    try {
      sent = await this.d.mailer.send("login_code", email, { code, minutes: CODE_TTL_MS / 60_000, purpose: i.purpose });
    } catch (e) {
      if (e instanceof MailError) return { ok: false, error: "mail_failed", kind: e.kind };
      throw e;
    }
    return { ok: true, challenge, resendAfterSec: RESEND_AFTER_MS / 1000, ...(sent.shown ? { shown: sent.shown } : {}) };
  }

  /** Проверить код. Верный — аккаунт (создаётся при первом входе), сессия, для claim — привязка владельца. */
  async verifyCode(i: {
    email: string;
    code: string;
    challenge: string | null;
    ip: string;
    device: string | null;
    currentToken?: string | null;
  }): Promise<VerifyResult> {
    const email = normalizeEmail(i.email ?? "");
    const code = cleanCode(i.code ?? "");
    if (!isEmail(email) || !code) return { ok: false, error: "invalid" };
    const now = this.now();
    const at = now.toISOString();
    const ih = ipHash(this.pepper, i.ip || "unknown");
    const lim = await this.limited("verify_ip", ih, now);
    if (!lim.ok) return { ok: false, error: "rate_limited", retryAfterSec: lim.retryAfterSec };
    await this.d.store.addRate("verify_ip", ih, at);

    const eh = emailHmac(this.pepper, email);
    const row = await this.d.store.lastCode(eh);
    if (!row) return { ok: false, error: "expired" };
    if (row.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, error: "locked" };
    if (row.used_at || Date.parse(row.expires_at) <= now.getTime()) return { ok: false, error: "expired" };

    const codeOk = sameSecret(row.code_hmac, codeHmac(this.pepper, eh, code));
    const browserOk = Boolean(i.challenge) && sameSecret(row.challenge_hmac, challengeHmac(this.pepper, i.challenge!));
    if (!codeOk || !browserOk) {
      const n = await this.d.store.bumpAttempt(row.id, at);
      const left = Math.max(0, CODE_MAX_ATTEMPTS - n);
      return left === 0 ? { ok: false, error: "locked" } : { ok: false, error: "wrong", left };
    }
    if (!(await this.d.store.useCode(row.id, at))) return { ok: false, error: "expired" };

    const { account, created } = await this.d.store.createAccount(eh, encryptField(this.d.keys.key, email, emailAad(eh)), at);
    await this.d.store.touchLogin(account.id, at);

    // Сессия: та же, если браузер уже вошёл этим аккаунтом (тогда верный код — только «код ещё раз»), иначе новая.
    let token: string | null = null;
    let sessionId: string;
    let expiresAt: string;
    const current = i.currentToken ? await this.sessionRow(i.currentToken, now) : null;
    if (current && current.account_id === account.id) {
      await this.d.store.setReauth(current.id, at);
      sessionId = current.id;
      expiresAt = current.expires_at;
    } else {
      if (current) await this.d.store.revokeSession(current.id, at); // в браузере был другой аккаунт — выходим из него
      token = newSecret();
      const t = sessionTimes(now.getTime());
      expiresAt = new Date(t.expiresAt).toISOString();
      sessionId = await this.d.store.insertSession({
        account_id: account.id,
        token_hash: sessionHash(this.pepper, token),
        device: i.device,
        created_at: at,
        reauth_at: at,
        expires_at: expiresAt,
        max_expires_at: new Date(t.maxExpiresAt).toISOString(),
      });
    }

    let claim: ClaimOutcome | undefined;
    if (row.purpose === "claim" && row.family_id) claim = await this.claim(row.family_id, account.id, email, eh, now);

    return {
      ok: true,
      accountId: account.id,
      isNew: created,
      token,
      sessionId,
      expiresAt,
      purpose: row.purpose,
      familyId: row.family_id,
      ...(claim ? { claim } : {}),
    };
  }

  /**
   * S1г: вход почтой, которую уже подтвердил внешний поставщик (Google, id_token проверен, email_verified = true) — тот же
   * аккаунт, что у входа кодом (HMAC почты), иначе новый. Сессия — как у кода (30 дней скользящая, предел 180), но БЕЗ «кода
   * ещё раз»: reauth_at пусто — опасные действия (удаление, экспорт, ссылки, участники, смена почты) по-прежнему требуют
   * свежий код на почту. Ящик поставщик не подтверждает: пометка «почта не принимает письма» и объединение книг после
   * переезда (А6-2) не снимаются — их снимает только код. Тот же браузер уже вошёл этим аккаунтом — сессия та же.
   * Вход — в журнал доступа (access_log, `login_google`, без почты: id аккаунта и хэш IP). familyId — привязка книги (claim,
   * правило Р8 то же, что у кода).
   */
  async signInVerifiedEmail(i: {
    email: string;
    provider: "google";
    trust: VerifiedTrust;
    ip: string;
    device: string | null;
    currentToken?: string | null;
    familyId?: string | null;
  }): Promise<VerifiedSignIn> {
    const email = normalizeEmail(i.email ?? "");
    if (!isEmail(email)) return { ok: false, error: "invalid_email" };
    const now = this.now();
    const at = now.toISOString();
    const ih = ipHash(this.pepper, i.ip || "unknown");
    const lim = await this.limited("verify_ip", ih, now);
    if (!lim.ok) return { ok: false, error: "rate_limited", retryAfterSec: lim.retryAfterSec };
    await this.d.store.addRate("verify_ip", ih, at);

    const eh = emailHmac(this.pepper, email);
    if (i.trust !== "provider") {
      // Т14 (#1171): ящик не на Google — email_verified значит «проверено когда-то». Без кода — только Google-аккаунт,
      // который уже подтвердил этот ящик кодом; иначе — код на почту (аккаунт не создаём, сессии нет)
      const subHash = this.googleSubjectHash(i.trust.subject);
      const known = await this.d.store.accountByHmac(eh);
      const confirmed = known ? await this.d.store.googleSubject(known.id) : null;
      if (!known || !confirmed || !sameSecret(confirmed, subHash)) return { ok: false, error: "confirm_email", subHash };
    }
    const { account, created } = await this.d.store.createAccount(eh, encryptField(this.d.keys.key, email, emailAad(eh)), at);
    await this.d.store.touchLogin(account.id, at, { mailbox: false });

    let token: string | null = null;
    let sessionId: string;
    let expiresAt: string;
    const current = i.currentToken ? await this.sessionRow(i.currentToken, now) : null;
    if (current && current.account_id === account.id) {
      sessionId = current.id; // тот же аккаунт: сессию не трогаем и «код ещё раз» не освежаем
      expiresAt = current.expires_at;
    } else {
      if (current) await this.d.store.revokeSession(current.id, at);
      token = newSecret();
      const t = sessionTimes(now.getTime());
      expiresAt = new Date(t.expiresAt).toISOString();
      sessionId = await this.d.store.insertSession({
        account_id: account.id,
        token_hash: sessionHash(this.pepper, token),
        device: i.device,
        created_at: at,
        reauth_at: null,
        expires_at: expiresAt,
        max_expires_at: new Date(t.maxExpiresAt).toISOString(),
      });
    }
    await this.d.store.logLogin({ accountId: account.id, method: i.provider, ipHash: ih, at });

    let claim: ClaimOutcome | undefined;
    if (i.familyId) claim = await this.claim(i.familyId, account.id, email, eh, now);
    return { ok: true, accountId: account.id, isNew: created, token, sessionId, expiresAt, ...(claim ? { claim } : {}) };
  }

  /** Т14 (#1171): HMAC Google-аккаунта (sub) — в cookie подтверждения и в базу идёт только он. */
  googleSubjectHash(subject: string): string {
    return googleSubHmac(this.pepper, subject);
  }

  /**
   * Т14 (#1171): ящик подтверждён верным кодом сразу после входа через Google — запомнить, какой Google-аккаунт его
   * подтвердил (дальше он входит без кода). subHash — из googleSubjectHash; не HMAC — ничего.
   */
  async confirmGoogle(accountId: string, subHash: string): Promise<void> {
    if (!/^[0-9a-f]{64}$/.test(subHash)) return;
    await this.d.store.setGoogleSubject(accountId, subHash);
  }

  private async sessionRow(token: string, now: Date) {
    if (!token) return null;
    const s = await this.d.store.sessionByHash(sessionHash(this.pepper, token));
    if (!s) return null;
    const alive = sessionAlive(
      { expiresAt: Date.parse(s.expires_at), maxExpiresAt: Date.parse(s.max_expires_at), revokedAt: s.revoked_at ? Date.parse(s.revoked_at) : null },
      now.getTime(),
    );
    return alive ? s : null;
  }

  /**
   * А2ж (#1067): билет передачи входа с глобального хоста. Билет верный и выдан этому региону, сессия жива, моложе двух
   * минут и ещё ни разу не использовалась (last_seen_at пусто) — отметить её использованной и вернуть токен для cookie.
   * Иначе expired (повтор билета, чужой регион, срок вышел; ответ не говорит, почему).
   * А2з (#1095 п. 4): мягкая привязка — хэш сети IP и user-agent этого запроса (`bind`) не совпал с билетом → сессия из
   * билета гасится, ответ rebind: человек подтверждает вход новым кодом здесь, на хосте региона (не отказ).
   */
  async adoptHandoff(ticket: string, region: string, bind: string): Promise<{ ok: true; token: string } | { ok: false; error: "expired" | "rebind" }> {
    const now = this.now();
    const t = openHandoff(this.pepper, ticket, region, now.getTime());
    if (!t) return { ok: false, error: "expired" };
    const s = await this.sessionRow(t.token, now);
    if (!s || s.last_seen_at || now.getTime() - Date.parse(s.created_at) > HANDOFF_SESSION_MAX_AGE_MS) return { ok: false, error: "expired" };
    if (!sameSecret(t.bind, bind)) {
      await this.d.store.revokeSession(s.id, now.toISOString());
      return { ok: false, error: "rebind" };
    }
    await this.d.store.touchSession(s.id, now.toISOString(), s.expires_at);
    return { ok: true, token: t.token };
  }

  /** А2ж (#1067): билет для хоста региона на новую сессию (после верного кода в базе региона); bind — handoffBinding. */
  handoffTicket(token: string, region: string, bind: string): string {
    return sealHandoff(this.pepper, { token, region, exp: this.now().getTime() + HANDOFF_TTL_MS, bind });
  }

  /** А2з (#1095 п. 4): хэш мягкой привязки билета для запроса с этим IP и user-agent. */
  handoffBinding(ip: string, userAgent: string | null): string {
    return handoffBinding(this.pepper, ip, userAgent);
  }

  /**
   * А2з (#1095 п. 5): общий лимит запросов кода и проверки с одного IP на глобальном хосте (база выкладки), поверх лимитов
   * региона аккаунта. Проверить и сразу учесть запрос.
   */
  async hostLimit(ip: string): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
    const now = this.now();
    const ih = ipHash(this.pepper, ip || "unknown");
    const r = await this.limited("host_ip", ih, now);
    if (!r.ok) return r;
    await this.d.store.addRate("host_ip", ih, now.toISOString());
    return { ok: true };
  }

  /**
   * А2з (#1095 п. 3): claim для аккаунта ДРУГОГО региона — проверка книги (Р8: занята / зарезервирована) здесь, в базе
   * книги, до письма; код потом выдаёт регион аккаунта. Те же ответы, что у requestCode (по книге, не по аккаунту).
   */
  async claimPrecheck(email: string, familyId: string): Promise<{ ok: true } | { ok: false; error: "invalid_email" | "no_family" | "has_owner" | "reserved"; hint?: string | null }> {
    const e = normalizeEmail(email ?? "");
    if (!isEmail(e)) return { ok: false, error: "invalid_email" };
    const c = await this.checkClaim(familyId, emailHmac(this.pepper, e), null, this.now());
    if (c.kind === "no_family") return { ok: false, error: "no_family" };
    if (!c.verdict.ok) return c.verdict.reason === "has_owner" ? { ok: false, error: "has_owner" } : { ok: false, error: "reserved", hint: c.hint };
    return { ok: true };
  }

  /** Сессия по токену из cookie; продление — не чаще раза в час. null — нет, истекла, отозвана. */
  async getSession(token: string | null | undefined): Promise<CurrentSession | null> {
    if (!token) return null;
    const now = this.now();
    const s = await this.sessionRow(token, now);
    if (!s) return null;
    let expiresAt = s.expires_at;
    const slid = slideSession(
      { lastSeenAt: s.last_seen_at ? Date.parse(s.last_seen_at) : null, createdAt: Date.parse(s.created_at), maxExpiresAt: Date.parse(s.max_expires_at) },
      now.getTime(),
    );
    if (slid !== null) {
      expiresAt = new Date(slid).toISOString();
      await this.d.store.touchSession(s.id, now.toISOString(), expiresAt).catch(() => undefined); // метка не критична
    }
    return { id: s.id, accountId: s.account_id, expiresAt, fresh: reauthFresh(s.reauth_at ? Date.parse(s.reauth_at) : null, now.getTime()) };
  }

  async logout(token: string | null | undefined): Promise<void> {
    if (!token) return;
    const s = await this.d.store.sessionByHash(sessionHash(this.pepper, token));
    if (s) await this.d.store.revokeSession(s.id, this.now().toISOString());
  }

  // ── S1в (#978): безопасность аккаунта ──

  /** «Мои сессии»: действующие сессии аккаунта, текущая помечена. */
  async sessions(me: CurrentSession): Promise<SessionInfo[]> {
    const rows = await this.d.store.listSessions(me.accountId, this.now().toISOString());
    return rows.map((r) => ({ id: r.id, device: r.device, createdAt: r.created_at, lastSeenAt: r.last_seen_at, current: r.id === me.id }));
  }

  /** Выйти на одном устройстве. Чужую сессию (другого аккаунта) не тронем: ok = false. wasCurrent — вышли из этого браузера. */
  async revokeSession(me: CurrentSession, sessionId: string): Promise<{ ok: boolean; wasCurrent: boolean }> {
    const ok = await this.d.store.revokeOne(me.accountId, sessionId, this.now().toISOString());
    return { ok, wasCurrent: ok && sessionId === me.id };
  }

  /** А-шапка (#1663, флаг account_nav): имя аккаунта из «Настроек» (null — не задано или не расшифровалось). */
  async displayName(accountId: string): Promise<string | null> {
    const a = await this.d.store.accountById(accountId);
    return a?.name_enc ? decryptField(this.d.keys.key, a.name_enc, nameAad(a.id)) : null;
  }

  /** А-шапка: задать имя (пустое — стереть). Шифруется ключом аккаунтов, как почта. */
  async setDisplayName(accountId: string, raw: unknown): Promise<{ ok: true } | { ok: false; error: "long" | "bad" }> {
    const c = cleanDisplayName(raw);
    if (!c.ok) return c;
    await this.d.store.setName(accountId, c.name === null ? null : encryptField(this.d.keys.key, c.name, nameAad(accountId)));
    return { ok: true };
  }

  /**
   * А-шапка: удалить аккаунт — опасное действие, только с кодом не старше 10 минут (me.fresh). Владелец книги — отказ: сначала
   * передать книгу соавтору или удалить её (А2, #1667). Решение Данила 20.12: участие в чужих книгах снимается (в журнал каждой
   * книги — «вышел из книги»), аккаунт удаляется полностью (почта, имя, сессии), заказы остаются у книг обезличенно. На почту —
   * письмо «аккаунт удалён» (адрес расшифровываем до удаления; сбой письма удаление не отменяет).
   */
  async deleteAccount(me: CurrentSession, o: { url?: string } = {}): Promise<"ok" | "need_reauth" | "owner" | "gone"> {
    if (!me.fresh) return "need_reauth";
    const account = await this.d.store.accountById(me.accountId);
    const email = account ? decryptField(this.d.keys.key, account.email_enc, emailAad(account.email_hmac)) : null;
    const r = await this.d.store.deleteAccount(me.accountId, this.now().toISOString());
    if (r.kind !== "ok") return r.kind;
    if (email) await this.d.mailer.send("account_deleted", email, { url: o.url ?? "/" }).catch(() => undefined);
    return "ok";
  }

  // ── А2 (#1666): лимит повторного чека ──

  /** Можно ли отправить чек ещё раз: не чаще раза в 10 минут на заказ и не больше 5 в сутки на аккаунт. Только проверка. */
  async receiptRate(accountId: string, orderId: string): Promise<ReceiptRate> {
    const now = this.now();
    for (const [scope, kind, id] of [
      ["receipt_order", "order", orderId],
      ["receipt_account", "account", accountId],
    ] as const) {
      const r = await this.limited(scope, rateKeyHmac(this.pepper, kind, id), now);
      if (!r.ok) return { ok: false, scope: kind, retryAfterSec: r.retryAfterSec };
    }
    return { ok: true };
  }

  /** Чек ушёл — учесть в обоих лимитах (ключи — HMAC id, без самих id). */
  async noteReceipt(accountId: string, orderId: string): Promise<void> {
    const at = this.now().toISOString();
    await this.d.store.addRate("receipt_order", rateKeyHmac(this.pepper, "order", orderId), at);
    await this.d.store.addRate("receipt_account", rateKeyHmac(this.pepper, "account", accountId), at);
  }

  /** «Выйти везде»: все сессии аккаунта, включая эту. Сколько отозвано. */
  async logoutEverywhere(me: CurrentSession): Promise<number> {
    return this.d.store.revokeAll(me.accountId, this.now().toISOString(), null);
  }

  /**
   * Смена почты, шаг 1: два кода — на прежний адрес и на новый (оба 10 минут, 5 попыток на пару). Это и есть «код ≤ 10 мин» для
   * опасного действия: прежняя почта подтверждается свежим кодом. Занят ли новый адрес другим аккаунтом, не говорим: узнать это
   * можно только введя код с того ящика (шаг 2).
   */
  async requestEmailChange(i: { session: CurrentSession; newEmail: string; ip: string }): Promise<EmailChangeRequest> {
    const newEmail = normalizeEmail(i.newEmail ?? "");
    if (!isEmail(newEmail)) return { ok: false, error: "invalid_email" };
    const account = await this.d.store.accountById(i.session.accountId);
    const oldEmail = account ? decryptField(this.d.keys.key, account.email_enc, emailAad(account.email_hmac)) : null;
    if (!account || !oldEmail) throw new Error("accounts: почта аккаунта не читается");
    const nh = emailHmac(this.pepper, newEmail);
    if (nh === account.email_hmac) return { ok: false, error: "same_email" };

    const now = this.now();
    const at = now.toISOString();
    const ih = ipHash(this.pepper, i.ip || "unknown");
    for (const [scope, key] of [
      ["code_ip", ih],
      ["code_email", nh],
      ["code_email", account.email_hmac],
    ] as const) {
      const r = await this.limited(scope, key, now);
      if (!r.ok) return { ok: false, error: "rate_limited", retryAfterSec: r.retryAfterSec };
    }
    const open = await this.d.store.openEmailChange(account.id);
    if (open && now.getTime() - Date.parse(open.created_at) < RESEND_AFTER_MS) {
      return { ok: false, error: "rate_limited", retryAfterSec: Math.ceil((Date.parse(open.created_at) + RESEND_AFTER_MS - now.getTime()) / 1000) };
    }

    const id = randomUUID();
    const oldCode = newCode();
    let freshCode = newCode();
    while (freshCode === oldCode) freshCode = newCode();
    await this.d.store.insertEmailChange(
      {
        id,
        account_id: account.id,
        session_id: i.session.id,
        new_email_hmac: nh,
        new_email_enc: encryptField(this.d.keys.key, newEmail, emailAad(nh)),
        old_code_hmac: changeCodeHmac(this.pepper, id, "old", oldCode),
        new_code_hmac: changeCodeHmac(this.pepper, id, "new", freshCode),
        created_at: at,
        expires_at: new Date(now.getTime() + CODE_TTL_MS).toISOString(),
      },
      at,
    );
    await this.d.store.addRate("code_ip", ih, at);
    await this.d.store.addRate("code_email", nh, at);
    await this.d.store.addRate("code_email", account.email_hmac, at);
    const minutes = CODE_TTL_MS / 60_000;
    try {
      const toOld = await this.d.mailer.send("email_change_code", oldEmail, { code: oldCode, minutes, side: "old", masked: maskEmail(newEmail) });
      const toNew = await this.d.mailer.send("email_change_code", newEmail, { code: freshCode, minutes, side: "new", masked: maskEmail(oldEmail) });
      const shown = { ...(toOld.shown ? { old: toOld.shown } : {}), ...(toNew.shown ? { new: toNew.shown } : {}) };
      return { ok: true, resendAfterSec: RESEND_AFTER_MS / 1000, ...(Object.keys(shown).length ? { shown } : {}) };
    } catch (e) {
      if (e instanceof MailError) return { ok: false, error: "mail_failed", kind: e.kind };
      throw e;
    }
  }

  /**
   * Смена почты, шаг 2: оба кода сразу. Верные — почта аккаунта новая, все остальные сессии отозваны, на прежний адрес уходит
   * уведомление. Неверные — «осталось попыток» (общие 5 на пару); код с другого устройства не подходит (заявка привязана к сессии).
   */
  async confirmEmailChange(i: { session: CurrentSession; oldCode: string; newCode: string; ip: string }): Promise<EmailChangeResult> {
    const oldCode = cleanCode(i.oldCode ?? "");
    const freshCode = cleanCode(i.newCode ?? "");
    if (!oldCode || !freshCode) return { ok: false, error: "invalid" };
    const now = this.now();
    const at = now.toISOString();
    const ih = ipHash(this.pepper, i.ip || "unknown");
    const lim = await this.limited("verify_ip", ih, now);
    if (!lim.ok) return { ok: false, error: "rate_limited", retryAfterSec: lim.retryAfterSec };
    await this.d.store.addRate("verify_ip", ih, at);

    const row = await this.d.store.openEmailChange(i.session.accountId);
    if (!row || row.session_id !== i.session.id || Date.parse(row.expires_at) <= now.getTime()) return { ok: false, error: "expired" };
    if (row.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, error: "locked" };

    const oldOk = sameSecret(row.old_code_hmac, changeCodeHmac(this.pepper, row.id, "old", oldCode));
    const newOk = sameSecret(row.new_code_hmac, changeCodeHmac(this.pepper, row.id, "new", freshCode));
    if (!oldOk || !newOk) {
      const n = await this.d.store.bumpEmailChange(row.id, at);
      const left = Math.max(0, CODE_MAX_ATTEMPTS - n);
      return left === 0 ? { ok: false, error: "locked" } : { ok: false, error: "wrong", left };
    }

    const account = await this.d.store.accountById(i.session.accountId);
    const oldEmail = account ? decryptField(this.d.keys.key, account.email_enc, emailAad(account.email_hmac)) : null;
    const newEmail = decryptField(this.d.keys.key, row.new_email_enc, emailAad(row.new_email_hmac));
    if (!account || !oldEmail || !newEmail) throw new Error("accounts: почта не читается");
    const done = await this.d.store.finishEmailChange(row.id, {
      accountId: account.id,
      newHmac: row.new_email_hmac,
      newEnc: row.new_email_enc,
      exceptSessionId: i.session.id,
      at,
    });
    if (done === "taken") return { ok: false, error: "taken" };
    if (done === "gone") return { ok: false, error: "expired" };
    await this.d.store.setReauth(i.session.id, at); // обе почты только что подтверждены
    // уведомление прежнему адресу: тот, кто потерял доступ к аккаунту, узнает об этом из письма. Сбой письма смену не отменяет.
    await this.d.mailer.send("email_changed", oldEmail, { masked: maskEmail(newEmail) }).catch(() => undefined);
    return { ok: true, masked: maskEmail(newEmail) };
  }

  /** Маска почты аккаунта («d•••@g•••.com») — для кабинета. */
  async maskedEmail(accountId: string): Promise<string | null> {
    const a = await this.d.store.accountById(accountId);
    const plain = a ? decryptField(this.d.keys.key, a.email_enc, emailAad(a.email_hmac)) : null;
    return plain ? maskEmail(plain) : null;
  }

  /** А5-1 (staff_v1): HMAC почты аккаунта — по нему админка узнаёт сотрудника (staff.email_hmac). Почту не расшифровываем. */
  async emailHmacOf(accountId: string): Promise<string | null> {
    return (await this.d.store.accountById(accountId))?.email_hmac ?? null;
  }

  /** А5-1: HMAC и шифртекст почты для строки staff — тем же перцем и ключом, что у аккаунтов (вход сотрудника — обычный код). */
  staffEmail(email: string): { emailHmac: string; emailEnc: string } | null {
    const e = normalizeEmail(email ?? "");
    if (!isEmail(e)) return null;
    const eh = emailHmac(this.pepper, e);
    return { emailHmac: eh, emailEnc: encryptField(this.d.keys.key, e, emailAad(eh)) };
  }

  /** А5-1: маска почты сотрудника из шифртекста строки staff. */
  maskStaffEmail(emailHmacValue: string, emailEnc: string): string | null {
    const plain = decryptField(this.d.keys.key, emailEnc, emailAad(emailHmacValue));
    return plain ? maskEmail(plain) : null;
  }

  /** Т7а (#1036): с какого момента почта аккаунта не принимает письма (null — принимает). Для предупреждения в кабинете. */
  async emailBouncedAt(accountId: string): Promise<string | null> {
    return (await this.d.store.accountById(accountId))?.email_bounced_at ?? null;
  }

  /** Владелец книги для баннера на странице семьи: маска почты и когда привязали. */
  async ownerNotice(familyId: string): Promise<{ masked: string | null; claimedAt: string | null; hasOwner: boolean } | null> {
    const f = await this.d.store.familyBrief(familyId);
    if (!f) return null;
    const o = await this.d.store.owner(familyId);
    if (!o) return { masked: null, claimedAt: f.owner_claimed_at, hasOwner: false };
    const plain = decryptField(this.d.keys.key, o.email_enc, emailAad(o.email_hmac));
    return { masked: plain ? maskEmail(plain) : null, claimedAt: f.owner_claimed_at, hasOwner: true };
  }

  async role(familyId: string, accountId: string) {
    return this.d.store.role(familyId, accountId);
  }

  async myFamilies(accountId: string) {
    return this.d.store.myFamilies(accountId);
  }

  /** Р8: можно ли этой почте стать владельцем. hint — маска почты, которой книга зарезервирована (только контакт). */
  private async checkClaim(
    familyId: string,
    eh: string,
    accountId: string | null,
    now: Date,
  ): Promise<{ kind: "no_family" } | { kind: "ok"; verdict: ClaimVerdict; hint: string | null; family: FamilyBrief }> {
    const family = await this.d.store.familyBrief(familyId);
    if (!family) return { kind: "no_family" };
    const owner = await this.d.store.owner(familyId);
    const contact = emailInText(family.contact);
    const verdict = claimDecision({
      emailHmac: eh,
      accountId: accountId ?? "",
      ownerAccountId: owner?.account_id ?? null,
      payerHmac: (await this.d.payerHmac?.(familyId)) ?? null,
      contactHmac: contact ? emailHmac(this.pepper, contact) : null,
      familyCreatedAt: Date.parse(family.created_at),
      now: now.getTime(),
    });
    const hint = !verdict.ok && verdict.reason === "reserved_contact" && contact ? maskEmail(contact) : null;
    return { kind: "ok", verdict, hint, family };
  }

  /**
   * Ф1 (staging 11.12): вошедший пользователь создал книгу (/start, /start?from=…) — стать владельцем без второго кода: сессия
   * аккаунта уже подтверждена кодом. Те же правила, что у claim по коду (Р8: занята / зарезервирована — не привязываем).
   */
  async claimForSession(me: CurrentSession, familyId: string): Promise<ClaimOutcome> {
    const account = await this.d.store.accountById(me.accountId);
    const email = account ? decryptField(this.d.keys.key, account.email_enc, emailAad(account.email_hmac)) : null;
    if (!account || !email) return "no_family";
    return this.claim(familyId, account.id, email, account.email_hmac, this.now());
  }

  private async claim(familyId: string, accountId: string, email: string, eh: string, now: Date): Promise<ClaimOutcome> {
    const c = await this.checkClaim(familyId, eh, accountId, now);
    if (c.kind === "no_family") return "no_family";
    if (!c.verdict.ok) return c.verdict.reason === "has_owner" ? "has_owner" : "reserved";
    if (c.verdict.already) return "already";
    const r = await this.d.store.claimOwner(familyId, accountId, now.toISOString());
    if (r === "taken") return "has_owner";
    // Уведомление владельцу (адаптер log / dev: в лог — только домен). Сбой письма не отменяет привязку.
    await this.d.mailer.send("owner_claimed", email, { masked: maskEmail(email) }).catch(() => undefined);
    try {
      this.d.afterOwnerClaimed?.(familyId);
    } catch {
      /* письмо «по пути семьи» не должно ломать привязку */
    }
    return "claimed";
  }

  // ── Т9 (#1080): соавторы ──

  /** Есть ли у книги владелец (переходный период: без владельца ссылка семьи сохраняет прежние права). */
  async hasOwner(familyId: string): Promise<boolean> {
    return Boolean(await this.d.store.owner(familyId));
  }

  /** Р3б: id аккаунта владельца — только для сервера (чьи книги составляют семью); на экран не отдаём. */
  async bookOwner(familyId: string): Promise<string | null> {
    return (await this.d.store.owner(familyId))?.account_id ?? null;
  }

  /** Р5б: кто состоит в книге и с какой ролью — только для сервера («Древо видят: N человек»); id на экран не отдаём. */
  async memberRoles(familyId: string): Promise<{ accountId: string; role: FamilyRole }[]> {
    return (await this.d.store.familyMembers(familyId)).map((m) => ({ accountId: m.account_id, role: m.role }));
  }

  /**
   * Пригласить соавтора по почте. Права (manage_members, свежий код) проверяет вызывающий через lib/authz. Письмо — код и
   * адрес входа, без ссылки с токеном семьи; повторное приглашение той же почты гасит прежнее. Лимит — как у кодов входа
   * на почту (письма на чужой ящик не идут потоком).
   */
  async invite(i: { session: CurrentSession; familyId: string; email: string; url: string; role?: InviteRole }): Promise<InviteResult> {
    // Т10 (#1099): приглашают соавтором (по умолчанию) или читателем; владельцем — только привязка книги, не письмо
    const role = i.role ?? "editor";
    if (!INVITE_ROLES.includes(role)) return { ok: false, error: "bad_role" };
    const email = normalizeEmail(i.email ?? "");
    if (!isEmail(email)) return { ok: false, error: "invalid_email" };
    const now = this.now();
    const at = now.toISOString();
    const eh = emailHmac(this.pepper, email);
    const me = await this.d.store.accountById(i.session.accountId);
    if (!me) return { ok: false, error: "invalid_email" };
    if (me.email_hmac === eh) return { ok: false, error: "self" };
    const existing = await this.d.store.accountByHmac(eh);
    if (existing && (await this.d.store.role(i.familyId, existing.id))) return { ok: false, error: "member" };
    const open = await this.d.store.openInvites(i.familyId, at);
    if (open.length >= MAX_OPEN_INVITES && !open.some((o) => o.email_hmac === eh)) return { ok: false, error: "too_many" };
    const r = await this.limited("code_email", eh, now);
    if (!r.ok) return { ok: false, error: "rate_limited", retryAfterSec: r.retryAfterSec };

    const code = newInviteCode();
    await this.d.store.insertInvite(
      {
        id: randomUUID(),
        family_id: i.familyId,
        email_hmac: eh,
        email_enc: encryptField(this.d.keys.key, email, emailAad(eh)),
        code_hmac: inviteCodeHmac(this.pepper, eh, code),
        role,
        invited_by: me.id,
        created_at: at,
        expires_at: new Date(now.getTime() + INVITE_TTL_MS).toISOString(),
      },
      at,
    );
    await this.d.store.addRate("code_email", eh, at);
    const inviter = decryptField(this.d.keys.key, me.email_enc, emailAad(me.email_hmac));
    let sent;
    try {
      sent = await this.d.mailer.send("invite", email, {
        code: formatInviteCode(code),
        days: INVITE_TTL_MS / (24 * 3600_000),
        url: i.url,
        masked: inviter ? maskEmail(inviter) : null,
        role,
      });
    } catch (e) {
      if (e instanceof MailError) return { ok: false, error: "mail_failed", kind: e.kind };
      throw e;
    }
    return { ok: true, masked: maskEmail(email), ...(sent.shown ? { shown: sent.shown } : {}) };
  }

  /**
   * Принять приглашение: вошедший аккаунт вводит код из письма. Код подходит только к почте этого аккаунта (HMAC почты в
   * формуле кода); 5 неверных — приглашения на эту почту гаснут; лимит проверок — как у кода входа (IP).
   */
  async acceptInvite(i: { session: CurrentSession; code: string; ip: string }): Promise<AcceptInviteResult> {
    const code = cleanInviteCode(i.code ?? "");
    if (!code) return { ok: false, error: "invalid" };
    const now = this.now();
    const at = now.toISOString();
    const ih = ipHash(this.pepper, i.ip || "unknown");
    const r = await this.limited("verify_ip", ih, now);
    if (!r.ok) return { ok: false, error: "rate_limited", retryAfterSec: r.retryAfterSec };
    await this.d.store.addRate("verify_ip", ih, at);
    const me = await this.d.store.accountById(i.session.accountId);
    if (!me) return { ok: false, error: "none" };
    const open = await this.d.store.openInvitesFor(me.email_hmac, at);
    const want = inviteCodeHmac(this.pepper, me.email_hmac, code);
    // #1973: код уже принят, и человек в книге — второе нажатие или повтор после обрыва. Сняли доступ — прежний код ничего не открывает
    const before = async (): Promise<AcceptInviteResult | null> => {
      const used = await this.d.store.acceptedInvite(me.email_hmac, want);
      const role = used && (await this.d.store.role(used.family_id, me.id));
      return role ? { ok: true, familyId: used.family_id, already: true, role: role === "viewer" ? "viewer" : "editor" } : null;
    };
    if (open.length === 0) return (await before()) ?? { ok: false, error: "none" };
    const hit = open.find((o) => sameSecret(o.code_hmac, want));
    if (!hit) {
      const done = await before();
      if (done) return done;
      const attempts = await this.d.store.bumpInvites(me.email_hmac, at);
      return attempts >= INVITE_MAX_ATTEMPTS ? { ok: false, error: "locked" } : { ok: false, error: "wrong", left: INVITE_MAX_ATTEMPTS - attempts };
    }
    const done = await this.d.store.acceptInvite(hit.id, me.id, at);
    if (done === "gone") return (await before()) ?? { ok: false, error: "none" };
    return { ok: true, familyId: hit.family_id, already: done === "already", role: hit.role };
  }

  /** Участники книги и открытые приглашения — маски почт, без адресов. */
  async participants(familyId: string, me: string): Promise<{ members: Participant[]; invites: PendingInvite[] }> {
    const at = this.now().toISOString();
    const [members, invites] = await Promise.all([this.d.store.familyMembers(familyId), this.d.store.openInvites(familyId, at)]);
    const mask = (enc: string, h: string) => {
      const plain = decryptField(this.d.keys.key, enc, emailAad(h));
      return plain ? maskEmail(plain) : null;
    };
    return {
      members: members.map((m) => ({ accountId: m.account_id, role: m.role, masked: mask(m.email_enc, m.email_hmac), me: m.account_id === me })),
      invites: invites.map((v) => ({ id: v.id, masked: mask(v.email_enc, v.email_hmac), role: v.role, expiresAt: v.expires_at })),
    };
  }

  /** Отменить приглашение; by — аккаунт, который отменяет (для журнала доступа). */
  async revokeInvite(familyId: string, inviteId: string, by: string): Promise<boolean> {
    return this.d.store.revokeInvite(familyId, inviteId, this.now().toISOString(), by);
  }

  /**
   * Снять доступ (решение Данила 11.12, #1099): соавтора и читателя снимает **только владелец**; владельца снять нельзя
   * (его меняет только поддержка). Выйти из книги может сам любой участник, кроме владельца. by — аккаунт, который снимает
   * (роль берём из базы, не из запроса). Запись в журнал доступа — в store. Личные ссылки участника отзывает вызывающий
   * (lib/db/access, revokeMemberLinks).
   */
  async removeMember(familyId: string, accountId: string, by: string): Promise<RemoveMemberResult> {
    const target = await this.d.store.role(familyId, accountId);
    if (!target || target === "owner") return "not_found";
    if (by !== accountId && (await this.d.store.role(familyId, by)) !== "owner") return "owner_only";
    return (await this.d.store.removeMember(familyId, accountId, this.now().toISOString(), by)) ? "ok" : "not_found";
  }

  /**
   * Сменить роль участника: соавтор ↔ читатель без снятия доступа и повторного приглашения (#1112). Меняет **только владелец**
   * (как и снятие, `by` — аккаунт из сессии, роль берём из базы, не из запроса); владельца сменить нельзя. Участник остаётся в
   * книге, его личная ссылка и сессии не отзываются — роль по ним читается из членства при каждом заходе. Запись в журнал
   * доступа — «member_role» (роль «было → стало» в resource, без почты) — в store, той же транзакцией.
   */
  async setMemberRole(familyId: string, accountId: string, role: unknown, by: string): Promise<SetMemberRoleResult> {
    if (!isInviteRole(role)) return "bad_role";
    const target = await this.d.store.role(familyId, accountId);
    if (!target || target === "owner") return "not_found";
    if ((await this.d.store.role(familyId, by)) !== "owner") return "owner_only";
    if (target === role) return "same";
    const done = await this.d.store.setMemberRole(familyId, accountId, role, this.now().toISOString(), by);
    return done ? "ok" : "not_found";
  }

  // ── А2 (#1667, решение Данила 20.12, флаг account_nav): передача владения книгой ──

  private mask(enc: string, h: string): string | null {
    const plain = decryptField(this.d.keys.key, enc, emailAad(h));
    return plain ? maskEmail(plain) : null;
  }

  /** Кому можно передать книгу: соавторы (участники с аккаунтом и ролью editor), без самого владельца. */
  async transferCandidates(familyId: string): Promise<Participant[]> {
    const rows = await this.d.store.familyMembers(familyId);
    return rows.filter((m) => m.role === "editor").map((m) => ({ accountId: m.account_id, role: m.role, masked: this.mask(m.email_enc, m.email_hmac), me: false }));
  }

  /** Открытая передача книги (для кабинета владельца). Срок вышел — передача отменяется («expired», журнал) и её нет. */
  async openTransfer(familyId: string): Promise<OpenTransfer | null> {
    const x = await this.liveTransfer(await this.d.store.openTransfer(familyId));
    if (!x) return null;
    const to = await this.d.store.accountById(x.to_account);
    return { id: x.id, toAccountId: x.to_account, toMasked: to ? this.mask(to.email_enc, to.email_hmac) : null, expiresAt: x.expires_at };
  }

  /** Передача открыта и срок не вышел; срок вышел — отменить с причиной expired (без исключения). */
  private async liveTransfer(x: OwnerTransferRow | null): Promise<OwnerTransferRow | null> {
    if (!x || x.confirmed_at || x.cancelled_at) return null;
    const now = this.now();
    if (Date.parse(x.expires_at) > now.getTime()) return x;
    await this.d.store.cancelTransfer(x.id, "expired", now.toISOString(), x.from_account).catch(() => false);
    return null;
  }

  /**
   * Начать передачу: владелец (роль из базы) со свежим кодом выбирает соавтора книги → письмо получателю со ссылкой подтверждения
   * (7 дней; в базе — HMAC ссылки). Права (transfer_owner, свежий код) проверяет и вызывающий через lib/authz — здесь та же
   * проверка ещё раз, по базе. Новая передача гасит прежнюю. Повтор письма тому же получателю — не раньше чем через минуту.
   * url(token) — адрес страницы подтверждения (/account/transfer/<token>) на сайте запроса.
   */
  async requestTransfer(i: { session: CurrentSession; familyId: string; toAccountId: string; url: (token: string) => string }): Promise<TransferRequest> {
    if (!i.session.fresh) return { ok: false, error: "need_reauth" };
    if (i.toAccountId === i.session.accountId) return { ok: false, error: "self" };
    if ((await this.d.store.role(i.familyId, i.session.accountId)) !== "owner") return { ok: false, error: "owner_only" };
    if ((await this.d.store.role(i.familyId, i.toAccountId)) !== "editor") return { ok: false, error: "not_editor" };
    const [me, to] = await Promise.all([this.d.store.accountById(i.session.accountId), this.d.store.accountById(i.toAccountId)]);
    const toEmail = to ? decryptField(this.d.keys.key, to.email_enc, emailAad(to.email_hmac)) : null;
    if (!me || !to || !toEmail) return { ok: false, error: "not_editor" };
    const now = this.now();
    const prev = await this.liveTransfer(await this.d.store.openTransfer(i.familyId));
    if (prev && prev.to_account === i.toAccountId && now.getTime() - Date.parse(prev.created_at) < RESEND_AFTER_MS) return { ok: false, error: "rate_limited" };

    const token = newSecret();
    const at = now.toISOString();
    const expiresAt = new Date(now.getTime() + TRANSFER_TTL_MS).toISOString();
    await this.d.store.insertTransfer(
      { id: randomUUID(), family_id: i.familyId, from_account: me.id, to_account: to.id, token_hmac: transferHmac(this.pepper, token), created_at: at, expires_at: expiresAt },
      at,
    );
    let sent;
    try {
      sent = await this.d.mailer.send("owner_transfer_ask", toEmail, { url: i.url(token), days: TRANSFER_TTL_MS / (24 * 3600_000), masked: this.mask(me.email_enc, me.email_hmac) });
    } catch (e) {
      if (e instanceof MailError) return { ok: false, error: "mail_failed", kind: e.kind };
      throw e;
    }
    return { ok: true, masked: this.mask(to.email_enc, to.email_hmac), expiresAt, ...(sent.shown ? { shown: sent.shown } : {}) };
  }

  /** Отменить открытую передачу — только владелец (роль из базы). false — отменять нечего. */
  async cancelTransfer(session: CurrentSession, familyId: string): Promise<boolean> {
    if ((await this.d.store.role(familyId, session.accountId)) !== "owner") return false;
    const x = await this.d.store.openTransfer(familyId);
    if (!x) return false;
    return this.d.store.cancelTransfer(x.id, "owner", this.now().toISOString(), session.accountId);
  }

  /** Получатель открыл ссылку: какая книга и от кого. Чужой аккаунт — other_account (ничего о книге не говорим). */
  async transferForToken(session: CurrentSession, token: string): Promise<TransferView> {
    const x = /^[0-9a-f]{64}$/.test(token ?? "") ? await this.d.store.transferByToken(transferHmac(this.pepper, token)) : null;
    if (!x) return { ok: false, error: "gone" };
    if (x.to_account !== session.accountId) return { ok: false, error: "other_account" };
    if (x.confirmed_at) return { ok: false, error: "done" };
    if (x.cancelled_at) return { ok: false, error: x.cancel_reason === "expired" ? "expired" : "gone" };
    if (!(await this.liveTransfer(x))) return { ok: false, error: "expired" };
    const from = await this.d.store.accountById(x.from_account);
    return { ok: true, familyId: x.family_id, fromMasked: from ? this.mask(from.email_enc, from.email_hmac) : null, expiresAt: x.expires_at };
  }

  /**
   * Получатель подтверждает: он — владелец, прежний владелец — соавтор (одной транзакцией, журнал «owner_transfer»). Письма обоим:
   * прежнему — «книга передана», новому — «вы владелец». cabinetUrl(familyId) — вход с возвратом в кабинет книги. Сбой письма
   * передачу не отменяет.
   */
  async confirmTransfer(session: CurrentSession, token: string, cabinetUrl: (familyId: string) => string): Promise<ConfirmTransferResult> {
    const x = /^[0-9a-f]{64}$/.test(token ?? "") ? await this.d.store.transferByToken(transferHmac(this.pepper, token)) : null;
    if (!x) return { ok: false, error: "gone" };
    if (x.to_account !== session.accountId) return { ok: false, error: "other_account" };
    if (x.cancelled_at && x.cancel_reason === "expired") return { ok: false, error: "expired" };
    const done = await this.d.store.finishTransfer(x.id, this.now().toISOString());
    if (done === "expired") await this.d.store.cancelTransfer(x.id, "expired", this.now().toISOString(), x.from_account).catch(() => false);
    if (done !== "ok") return { ok: false, error: done };
    await this.d.afterOwnerChanged?.(x.family_id).catch((e: unknown) => console.warn(`[auth] Род не узнал о новом владельце — ${e instanceof Error ? e.message.slice(0, 80) : "ошибка"}`));
    const [from, to] = await Promise.all([this.d.store.accountById(x.from_account), this.d.store.accountById(x.to_account)]);
    const fromEmail = from ? decryptField(this.d.keys.key, from.email_enc, emailAad(from.email_hmac)) : null;
    const toEmail = to ? decryptField(this.d.keys.key, to.email_enc, emailAad(to.email_hmac)) : null;
    const url = cabinetUrl(x.family_id);
    if (fromEmail) await this.d.mailer.send("owner_transferred", fromEmail, { side: "old", masked: toEmail ? maskEmail(toEmail) : null, url }).catch(() => undefined);
    if (toEmail) await this.d.mailer.send("owner_transferred", toEmail, { side: "new", masked: fromEmail ? maskEmail(fromEmail) : null, url }).catch(() => undefined);
    return { ok: true, familyId: x.family_id };
  }
}
