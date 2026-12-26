// Ф9 (#2042, флаг support_email_change): поддержка меняет почту, к которой у человека больше нет доступа.
//
// Порядок — и ни один шаг не обойти:
//   1. сотрудник находит аккаунт по прежней почте (видит маску и число книг) и называет, как проверил человека;
//   2. на прежний адрес сразу уходит «Поддержка меняет почту» со ссылкой «Это не я», на новый — код и одноразовая ссылка;
//   3. код вводит сам человек на странице из письма — сотрудник кода не видит и не спрашивает;
//   4. подтверждает ДРУГОЙ сотрудник. Оба, начавший и подтвердивший, — в списке не меньше суток до начала, и права им за это
//      время не меняли (#2142): второго сотрудника нельзя завести под одну заявку;
//   5. через 24 часа от начала задание auth.support_email меняет почту и закрывает вход на всех устройствах.
// «Это не я» останавливает заявку в любой момент до шага 5 — по ссылке из письма или в кабинете (#2143: прежний ящик не открывается,
// а вход на телефоне ещё есть). Все проверки — здесь и в базе (support_email_changes), экран
// только показывает. Строка access_log пишется в одной транзакции с шагом: нет журнала — нет действия.
// Чистый модуль: хранилище, письма, часы и адреса приходят параметрами (тесты — lib/db/staff/email-change.test.ts на PGlite).
// Принцип приватности №1: адреса, коды и ссылки — в базе только HMAC и шифртекст; в журнале — короткий id аккаунта.
import { CODE_MAX_ATTEMPTS, cleanCode, emailHmac, HEX64, isEmail, maskEmail, newCode, newSecret, normalizeEmail, RESEND_AFTER_MS, supportEmailHmac } from "@/lib/auth/core";
import { decryptField, emailAad, encryptField } from "@/lib/auth/crypto";
import { sameSecret } from "@/lib/db/token-core";
import { MailError, type Mailer, type MailParams, type MailTemplate } from "@/lib/mail/port";
import { TICKET_RE } from "@/lib/privacy/config";
import type { StaffRow } from "./types";

const HOUR = 3600_000;
/** Сколько ждём «Это не я». Число «24 часа» стоит и в письмах, и на страницах — менять вместе. */
export const WAIT_HOURS = 24;
/** Не довели до конца за трое суток — заявка гаснет. */
export const TTL_HOURS = 72;
export const CODE_HOURS = 24;
export const MAX_SENDS = 5;
export const PER_STAFF_DAY = 10;
export const PER_ACCOUNT_DAY = 3;
/** Сколько раз в час с одного IP можно ошибиться ссылкой или вводить код. */
export const PER_IP_HOUR = 30;

/** Как сотрудник проверил, что аккаунт этого человека. Только код — слов о человеке в журнале нет. */
export const BASIS_RU = {
  paid_order: "Назвал номер и дату оплаченного заказа",
  book_details: "Назвал то, что видно только в книге",
  coauthor: "Подтвердил соавтор книги",
  in_person: "Пришёл лично с документом",
} as const;
export type Basis = keyof typeof BASIS_RU;
export const isBasis = (v: unknown): v is Basis => typeof v === "string" && Object.hasOwn(BASIS_RU, v);

/** Кому доступна смена почты: поддержка и суперадмин. */
export const EMAIL_CHANGE_ROLES = ["superadmin", "support"] as const;

/** #2142: сколько часов до начала заявки сотрудник уже должен быть в списке с теми же правами. */
export const SETTLED_HOURS = 24;
/** updated_at меняют добавление, смена роли и включение — значит, с этого времени права те же. */
export const isSettled = (s: Pick<StaffRow, "updated_at">, at: string | number) => Date.parse(s.updated_at) <= (typeof at === "number" ? at : Date.parse(at)) - SETTLED_HOURS * HOUR;

export type ChangeClose = "owner" | "staff" | "expired" | "taken" | "changed" | "mail_failed";

export interface ChangeRow {
  id: string;
  account_id: string;
  old_email_hmac: string;
  new_email_hmac: string;
  new_email_enc: string;
  confirm_hmac: string;
  code_hmac: string;
  attempts: number;
  sends: number;
  code_sent_at: string;
  cancel_hmac: string;
  old_notice: string;
  basis: string;
  ticket: string | null;
  requested_by: string;
  requested_at: string;
  not_before: string;
  expires_at: string;
  code_ok_at: string | null;
  approved_by: string | null;
  approved_at: string | null;
  applied_at: string | null;
  closed_at: string | null;
  close_reason: string | null;
}

export interface ChangeAccount {
  id: string;
  email_hmac: string;
  email_enc: string;
}

/** Строка access_log шага — хранилище пишет её в той же транзакции, что и сам шаг. */
export interface ChangeLog {
  actor_kind: "operator" | "superadmin" | "family" | "system";
  actor_id: string;
  action: string;
  resource: string;
  reason_code: string | null;
  ticket: string | null;
  ip_hash: string | null;
}

export type NewChange = Omit<ChangeRow, "attempts" | "sends" | "old_notice" | "code_ok_at" | "approved_by" | "approved_at" | "applied_at" | "closed_at" | "close_reason">;

export interface EmailChangeStore {
  log(e: ChangeLog, at: string): Promise<void>;
  /** Живой аккаунт (не удалён) по HMAC почты / по id. */
  accountByHmac(emailHmac: string): Promise<ChangeAccount | null>;
  accountById(id: string): Promise<ChangeAccount | null>;
  /** Сколько книг у аккаунта (в любой роли). */
  bookCount(accountId: string): Promise<number>;
  /** Есть ли строка staff (хоть выключенная) с этой почтой: почту сотрудника этим путём не меняем. */
  isStaffEmail(emailHmac: string): Promise<boolean>;
  startedSince(by: { staffId?: string; accountId?: string }, since: string): Promise<number>;
  /** false — у аккаунта уже есть открытая заявка. */
  insert(row: NewChange, log: ChangeLog): Promise<boolean>;
  noteOld(id: string, notice: "sent" | "rejected"): Promise<void>;
  byId(id: string): Promise<ChangeRow | null>;
  byConfirm(hmac: string): Promise<ChangeRow | null>;
  byCancel(hmac: string): Promise<ChangeRow | null>;
  /** Незакрытая заявка аккаунта (открытая — не больше одной; срок проверяет вызывающий). */
  openFor(accountId: string): Promise<ChangeRow | null>;
  list(limit: number): Promise<ChangeRow[]>;
  /** Новое письмо: прежние ссылка и код перестают подходить. false — заявка не ждёт кода, рано или писем уже MAX_SENDS. */
  newLetter(id: string, o: { confirmHmac: string; codeHmac: string; at: string; lastSentBefore: string; maxSends: number }, log: ChangeLog): Promise<boolean>;
  /** Занять попытку ДО сверки кода: параллельные запросы не проверят больше пяти кодов. false — попыток нет или заявка закрыта. */
  takeAttempt(id: string, confirmHmac: string): Promise<number | null>;
  codeOk(id: string, confirmHmac: string, at: string, log: ChangeLog): Promise<boolean>;
  /** Условия на обоих сотрудников (права, SETTLED_HOURS) — ещё раз здесь, в той же транзакции. */
  approve(id: string, o: { by: string; at: string }, log: ChangeLog): Promise<boolean>;
  close(id: string, o: { at: string; reason: ChangeClose }, log: ChangeLog): Promise<boolean>;
  /** Кого пора доделать: срок вышел или подтверждено и 24 часа прошли. */
  due(now: string, limit: number): Promise<ChangeRow[]>;
  /**
   * Одна транзакция: журнал, новая почта, снять пометку «не принимает письма» и привязку Google, закрыть ВСЕ сессии и заявки
   * обычной смены почты. Всё, что должно быть выполнено, проверяется ещё раз под блокировкой строки.
   */
  apply(id: string, at: string, log: ChangeLog): Promise<"ok" | "taken" | "changed" | "gone">;
  addIp(hmac: string, at: string): Promise<void>;
  countIp(hmac: string, since: string): Promise<number>;
}

export interface EmailChangeDeps {
  store: EmailChangeStore;
  staffById(id: string): Promise<StaffRow | null>;
  mailer: Mailer;
  /** Отправить письмо владельцу аккаунта на языке его книги (по умолчанию — просто mailer.send). */
  send?<T extends MailTemplate>(accountId: string, template: T, to: string, params: MailParams[T]): Promise<{ shown?: string }>;
  keys: { pepper: string; key: Buffer };
  /** Адрес сайта без «/» в конце. null — адрес не настроен: начинать нельзя, ссылки в письмах будут мёртвыми. */
  origin: string | null;
  newId(): string;
  now?(): Date;
}

const STAFF_ERRORS = {
  not_staff: "Сменить почту человеку может только поддержка или суперадмин, вошедшие кодом на почту.",
  mail_off: "Письма сейчас не отправляются или не задан адрес сайта — без письма на прежний адрес смену не начинаем.",
  bad_email: "Проверьте адрес: он не похож на почту.",
  not_found: "Аккаунта с такой почтой нет. Проверьте адрес с человеком.",
  staff_email: "Эта почта сотрудника — здесь её не меняем.",
  same_email: "Это та же почта, что и сейчас.",
  bad_basis: "Выберите, как вы проверили, что аккаунт этого человека.",
  bad_ticket: "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков), без имён и контактов.",
  busy: "По этому аккаунту уже идёт смена почты — она в списке ниже.",
  limit: "Слишком много смен почты за сутки. Продолжить можно завтра.",
  mail_failed: "Письмо не ушло, смена не начата. Попробуйте позже.",
  new_rejected: "Новый адрес не принимает письма. Проверьте его с человеком и начните заново.",
  gone: "Эта заявка уже закрыта или завершена.",
  too_soon: "Новое письмо можно отправить через минуту после прежнего, всего — не больше пяти.",
  no_code: "Сначала человек должен ввести код из письма.",
  need_other: "Свою заявку подтверждает другой сотрудник.",
  too_new: "Начать и подтвердить смену почты могут только сотрудники, которые были в списке не меньше суток до начала заявки и чьи права с тех пор не меняли.",
} as const;
export type StaffError = keyof typeof STAFF_ERRORS;
export type StaffOutcome<T> = { ok: true; value: T } | { ok: false; error: StaffError; message: string };

export type ConfirmState = "enter" | "waiting" | "applied" | "locked" | "code_expired" | "gone";
export type CancelState = "can" | "stopped" | "applied" | "gone";

export type ConfirmResult = { ok: true } | { ok: false; error: "format" | "wrong" | "locked" | "code_expired" | "taken" | "gone" | "rate"; left?: number };

export type EmailChange = ReturnType<typeof createEmailChange>;

/** Открыта ли заявка (не завершена, не закрыта, срок не вышел). */
export const isOpen = (r: Pick<ChangeRow, "applied_at" | "closed_at" | "expires_at">, now: number) => !r.applied_at && !r.closed_at && Date.parse(r.expires_at) > now;

export function createEmailChange(d: EmailChangeDeps) {
  const now = () => d.now?.() ?? new Date();
  const h = (kind: "confirm" | "code" | "cancel" | "ip", v: string) => supportEmailHmac(d.keys.pepper, kind, v);
  const fail = <T>(error: StaffError): StaffOutcome<T> => ({ ok: false, error, message: STAFF_ERRORS[error] });
  const send = <T extends MailTemplate>(accountId: string, template: T, to: string, params: MailParams[T]) =>
    d.send ? d.send(accountId, template, to, params) : d.mailer.send(template, to, params);
  const plain = (a: { email_hmac: string; email_enc: string }) => decryptField(d.keys.key, a.email_enc, emailAad(a.email_hmac));

  const entry = (
    who: { kind: ChangeLog["actor_kind"]; id: string; ipHash?: string | null },
    action: string,
    accountId: string | null,
    o: { basis?: string | null; ticket?: string | null } = {},
  ): ChangeLog => ({
    actor_kind: who.kind,
    actor_id: who.id,
    action,
    resource: accountId ? `account:${accountId.slice(0, 8)}` : "account:none",
    reason_code: o.basis ?? null,
    ticket: o.ticket ?? null,
    ip_hash: who.ipHash ?? null,
  });
  const staffWho = (s: StaffRow, ipHash: string | null) => ({ kind: s.role === "superadmin" ? ("superadmin" as const) : ("operator" as const), id: s.id, ipHash });

  /** Сотрудник — всегда свежей строкой из базы: выключили или сменили роль — прав уже нет. */
  async function staff(id: string): Promise<StaffRow | null> {
    const s = await d.staffById(id);
    return s && s.active && (EMAIL_CHANGE_ROLES as readonly string[]).includes(s.role) ? s : null;
  }

  function letter() {
    const secret = newSecret();
    const code = newCode();
    return { secret, code, confirmHmac: h("confirm", secret), codeHmac: h("code", `${secret}:${code}`) };
  }
  const confirmUrl = (secret: string) => `${d.origin}/email-change/confirm/${secret}`;
  const cancelUrl = (secret: string) => `${d.origin}/email-change/stop/${secret}`;

  /** Ошибка ссылкой или кодом с одного адреса — не больше PER_IP_HOUR в час (счётчик свой, со входом не смешан). */
  async function ipFull(ip: string, t: Date): Promise<boolean> {
    return (await d.store.countIp(h("ip", ip || "unknown"), new Date(t.getTime() - HOUR).toISOString())) >= PER_IP_HOUR;
  }

  function confirmState(r: ChangeRow | null, t: number): ConfirmState {
    if (r?.applied_at) return "applied";
    if (!r || !isOpen(r, t)) return "gone";
    if (r.code_ok_at) return "waiting";
    if (r.attempts >= CODE_MAX_ATTEMPTS) return "locked";
    return Date.parse(r.code_sent_at) + CODE_HOURS * HOUR <= t ? "code_expired" : "enter";
  }
  const cancelState = (r: ChangeRow | null, t: number): CancelState =>
    r?.applied_at ? "applied" : !r ? "gone" : isOpen(r, t) ? "can" : r.close_reason === "owner" ? "stopped" : "gone";

  return {
    /** Найти аккаунт по прежней почте. Каждый поиск — строка журнала: перебирать чужие адреса незаметно нельзя. */
    async find(i: { staffId: string; email: string; ipHash: string | null }): Promise<StaffOutcome<{ accountId: string }>> {
      const me = await staff(i.staffId);
      if (!me) return fail("not_staff");
      const email = normalizeEmail(i.email ?? "");
      if (!isEmail(email)) return fail("bad_email");
      const a = await d.store.accountByHmac(emailHmac(d.keys.pepper, email));
      await d.store.log(entry(staffWho(me, i.ipHash), "support_email_find", a?.id ?? null), now().toISOString());
      return a ? { ok: true, value: { accountId: a.id } } : fail("not_found");
    },

    /** Что видит сотрудник об аккаунте: маска почты и число книг, больше ничего. */
    async card(accountId: string): Promise<{ masked: string; books: number } | null> {
      const a = await d.store.accountById(accountId);
      const email = a ? plain(a) : null;
      return a && email ? { masked: maskEmail(email), books: await d.store.bookCount(a.id) } : null;
    },

    async start(i: {
      staffId: string;
      accountId: string;
      newEmail: string;
      basis: unknown;
      ticket: string;
      ipHash: string | null;
    }): Promise<StaffOutcome<{ id: string; notBefore: string; oldRejected: boolean; shown: string[] }>> {
      const me = await staff(i.staffId);
      if (!me) return fail("not_staff");
      if (!isSettled(me, now().getTime())) return fail("too_new");
      if (d.mailer.mode === "log" || !d.origin) return fail("mail_off");
      const email = normalizeEmail(i.newEmail ?? "");
      if (!isEmail(email)) return fail("bad_email");
      if (!isBasis(i.basis)) return fail("bad_basis");
      const ticket = i.ticket.trim() || null;
      if (ticket && !TICKET_RE.test(ticket)) return fail("bad_ticket");
      const a = await d.store.accountById(i.accountId);
      const oldEmail = a ? plain(a) : null;
      if (!a || !oldEmail) return fail("not_found");
      const nh = emailHmac(d.keys.pepper, email);
      if (nh === a.email_hmac) return fail("same_email");
      // почта сотрудника — это вход в админку: ни забрать её у сотрудника, ни войти сотрудником через чужую заявку нельзя
      if ((await d.store.isStaffEmail(a.email_hmac)) || (await d.store.isStaffEmail(nh))) return fail("staff_email");
      const t = now();
      const day = new Date(t.getTime() - 24 * HOUR).toISOString();
      if ((await d.store.startedSince({ staffId: me.id }, day)) >= PER_STAFF_DAY || (await d.store.startedSince({ accountId: a.id }, day)) >= PER_ACCOUNT_DAY) return fail("limit");

      const id = d.newId();
      const at = t.toISOString();
      const l = letter();
      const stop = newSecret();
      const notBefore = new Date(t.getTime() + WAIT_HOURS * HOUR).toISOString();
      const o = { basis: i.basis, ticket };
      const made = await d.store.insert(
        {
          id,
          account_id: a.id,
          old_email_hmac: a.email_hmac,
          new_email_hmac: nh,
          new_email_enc: encryptField(d.keys.key, email, emailAad(nh)),
          confirm_hmac: l.confirmHmac,
          code_hmac: l.codeHmac,
          code_sent_at: at,
          cancel_hmac: h("cancel", stop),
          basis: i.basis,
          ticket,
          requested_by: me.id,
          requested_at: at,
          not_before: notBefore,
          expires_at: new Date(t.getTime() + TTL_HOURS * HOUR).toISOString(),
        },
        entry(staffWho(me, i.ipHash), "support_email_start", a.id, o),
      );
      if (!made) return fail("busy");
      const drop = () => d.store.close(id, { at: now().toISOString(), reason: "mail_failed" }, entry({ kind: "system", id: "support_email" }, "support_email_close", a.id, o));

      // Сначала — прежний адрес: пока хозяина не предупредили, на новый не уходит ничего. Ящика больше нет (отказ насовсем) —
      // это и есть обычный случай, идём дальше с пометкой для сотрудников; любая другая неудача — заявки нет.
      const shown: string[] = [];
      let oldRejected = false;
      try {
        const r = await send(a.id, "support_email_notice", oldEmail, { url: cancelUrl(stop), masked: maskEmail(email) });
        if (r.shown) shown.push(r.shown);
      } catch (e) {
        if (!(e instanceof MailError) || e.kind !== "rejected") {
          await drop();
          return fail("mail_failed");
        }
        oldRejected = true;
      }
      await d.store.noteOld(id, oldRejected ? "rejected" : "sent");
      try {
        const r = await send(a.id, "support_email_confirm", email, { code: l.code, url: confirmUrl(l.secret) });
        if (r.shown) shown.push(r.shown);
      } catch (e) {
        await drop();
        return fail(e instanceof MailError && e.kind === "rejected" ? "new_rejected" : "mail_failed");
      }
      return { ok: true, value: { id, notBefore, oldRejected, shown } };
    },

    /** Новое письмо с новым кодом и ссылкой — прежние больше не подходят. */
    async resend(i: { staffId: string; id: string; ipHash: string | null }): Promise<StaffOutcome<{ shown: string[] }>> {
      const me = await staff(i.staffId);
      if (!me) return fail("not_staff");
      if (d.mailer.mode === "log" || !d.origin) return fail("mail_off");
      const r = await d.store.byId(i.id);
      const t = now();
      if (!r || !isOpen(r, t.getTime()) || r.code_ok_at || r.old_notice === "pending") return fail("gone");
      const to = decryptField(d.keys.key, r.new_email_enc, emailAad(r.new_email_hmac));
      if (!to) return fail("gone");
      const l = letter();
      const ok = await d.store.newLetter(
        r.id,
        { confirmHmac: l.confirmHmac, codeHmac: l.codeHmac, at: t.toISOString(), lastSentBefore: new Date(t.getTime() - RESEND_AFTER_MS).toISOString(), maxSends: MAX_SENDS },
        entry(staffWho(me, i.ipHash), "support_email_letter", r.account_id, r),
      );
      if (!ok) return fail("too_soon");
      try {
        const s = await send(r.account_id, "support_email_confirm", to, { code: l.code, url: confirmUrl(l.secret) });
        return { ok: true, value: { shown: s.shown ? [s.shown] : [] } };
      } catch (e) {
        return fail(e instanceof MailError && e.kind === "rejected" ? "new_rejected" : "mail_failed");
      }
    },

    /** Подтверждает другой сотрудник, после кода человека. Кто начал — не может; кого добавили или правили позже чем за сутки до начала — тоже. */
    async approve(i: { staffId: string; id: string; ipHash: string | null }): Promise<StaffOutcome<{ notBefore: string }>> {
      const me = await staff(i.staffId);
      if (!me) return fail("not_staff");
      const r = await d.store.byId(i.id);
      const t = now();
      if (!r || !isOpen(r, t.getTime()) || r.approved_at) return fail("gone");
      if (r.requested_by === me.id) return fail("need_other");
      const starter = await staff(r.requested_by);
      if (!isSettled(me, r.requested_at) || !starter || !isSettled(starter, r.requested_at)) return fail("too_new");
      if (!r.code_ok_at) return fail("no_code");
      const ok = await d.store.approve(r.id, { by: me.id, at: t.toISOString() }, entry(staffWho(me, i.ipHash), "support_email_approve", r.account_id, r));
      return ok ? { ok: true, value: { notBefore: r.not_before } } : fail("gone");
    },

    /** Остановить может любой сотрудник с этим правом, пока почта не сменилась. */
    async stopByStaff(i: { staffId: string; id: string; ipHash: string | null }): Promise<StaffOutcome<null>> {
      const me = await staff(i.staffId);
      if (!me) return fail("not_staff");
      const r = await d.store.byId(i.id);
      if (!r) return fail("gone");
      const ok = await d.store.close(r.id, { at: now().toISOString(), reason: "staff" }, entry(staffWho(me, i.ipHash), "support_email_cancel", r.account_id, r));
      return ok ? { ok: true, value: null } : fail("gone");
    },

    list: (limit = 60) => d.store.list(limit),
    /** Маска нового адреса — для списка сотрудников и страниц человека. */
    maskNew(r: Pick<ChangeRow, "new_email_hmac" | "new_email_enc">): string {
      const e = decryptField(d.keys.key, r.new_email_enc, emailAad(r.new_email_hmac));
      return e ? maskEmail(e) : "•••";
    },

    // ── страницы человека (без входа: секрет ссылки — 32 случайных байта) ──

    /** Открыть страницу из письма на новый адрес. Только чтение: проверяющий ссылки почтовый робот ничего не меняет. */
    async confirmView(secret: string): Promise<{ state: ConfirmState; notBefore: string | null }> {
      const r = HEX64.test(secret) ? await d.store.byConfirm(h("confirm", secret)) : null;
      return { state: confirmState(r, now().getTime()), notBefore: r?.not_before ?? null };
    },

    async confirm(i: { secret: string; code: string; ip: string }): Promise<ConfirmResult> {
      const t = now();
      const at = t.toISOString();
      if (await ipFull(i.ip, t)) return { ok: false, error: "rate" };
      const code = cleanCode(i.code ?? "");
      if (!code) return { ok: false, error: "format" };
      await d.store.addIp(h("ip", i.ip || "unknown"), at);
      const ch = HEX64.test(i.secret) ? h("confirm", i.secret) : null;
      const r = ch ? await d.store.byConfirm(ch) : null;
      const state = confirmState(r, t.getTime());
      if (!r || !ch || state === "gone" || state === "applied") return { ok: false, error: "gone" };
      if (state === "waiting") return { ok: true }; // код уже принят: второе нажатие ничего не меняет
      if (state !== "enter") return { ok: false, error: state };
      const n = await d.store.takeAttempt(r.id, ch);
      if (n === null) return { ok: false, error: "locked" };
      if (!sameSecret(r.code_hmac, h("code", `${i.secret}:${code}`))) {
        const left = Math.max(0, CODE_MAX_ATTEMPTS - n);
        return left ? { ok: false, error: "wrong", left } : { ok: false, error: "locked" };
      }
      const who = { kind: "family" as const, id: r.account_id };
      // Занят ли адрес, говорим только тому, кто доказал, что ящик его. Сотрудник увидит «эта почта не подходит».
      if (await d.store.accountByHmac(r.new_email_hmac)) {
        await d.store.close(r.id, { at, reason: "taken" }, entry(who, "support_email_close", r.account_id, r));
        return { ok: false, error: "taken" };
      }
      return (await d.store.codeOk(r.id, ch, at, entry(who, "support_email_code", r.account_id, r))) ? { ok: true } : { ok: false, error: "gone" };
    },

    async cancelView(secret: string): Promise<{ state: CancelState }> {
      const r = HEX64.test(secret) ? await d.store.byCancel(h("cancel", secret)) : null;
      return { state: cancelState(r, now().getTime()) };
    },

    /** «Это не я»: останавливает на любом шаге до самой смены, в том числе после кода и подтверждения. */
    async cancel(i: { secret: string; ip: string }): Promise<CancelState | "rate"> {
      const t = now();
      const at = t.toISOString();
      const ch = HEX64.test(i.secret) ? h("cancel", i.secret) : null;
      const r = ch ? await d.store.byCancel(ch) : null;
      if (!r) {
        // Лимит — только на неверные ссылки: верная «Это не я» работает всегда, даже если с того же адреса кто-то перебирал
        if (await ipFull(i.ip, t)) return "rate";
        await d.store.addIp(h("ip", i.ip || "unknown"), at);
        return "gone";
      }
      const state = cancelState(r, t.getTime());
      if (state !== "can") return state;
      if (await d.store.close(r.id, { at, reason: "owner" }, entry({ kind: "family", id: r.account_id }, "support_email_cancel", r.account_id, r))) return "stopped";
      return cancelState(await d.store.byId(r.id), t.getTime());
    },

    // ── кабинет хозяина аккаунта (#2143): вход уже есть, секрет из письма не нужен ──

    /** Идёт ли сейчас смена почты этого аккаунта. Только чтение. */
    async openFor(accountId: string): Promise<{ id: string; notBefore: string } | null> {
      const r = await d.store.openFor(accountId);
      return r && isOpen(r, now().getTime()) ? { id: r.id, notBefore: r.not_before } : null;
    },

    /** «Это не я» из кабинета. accountId — из сессии, не из формы: чужую заявку остановить нельзя. */
    async cancelByOwner(i: { accountId: string; id: string }): Promise<CancelState> {
      const t = now();
      const mine = async () => {
        const r = await d.store.byId(i.id);
        return r?.account_id === i.accountId ? r : null;
      };
      const r = await mine();
      const state = cancelState(r, t.getTime());
      if (!r || state !== "can") return state;
      if (await d.store.close(r.id, { at: t.toISOString(), reason: "owner" }, entry({ kind: "family", id: r.account_id }, "support_email_cancel", r.account_id, r))) return "stopped";
      return cancelState(await mine(), t.getTime());
    },

    // ── задание auth.support_email ──

    /** Сменить почту там, где всё выполнено и сутки прошли; погасить просроченные. Повтор безопасен. */
    async run(o: { limit?: number; deadline?: number } = {}): Promise<{ applied: number; expired: number; stopped: number }> {
      const out = { applied: 0, expired: 0, stopped: 0 };
      for (const r of await d.store.due(now().toISOString(), o.limit ?? 50)) {
        const t = now();
        if (o.deadline !== undefined && t.getTime() > o.deadline) break;
        const at = t.toISOString();
        const sys = { kind: "system" as const, id: "support_email" };
        if (Date.parse(r.expires_at) <= t.getTime()) {
          if (await d.store.close(r.id, { at, reason: "expired" }, entry(sys, "support_email_close", r.account_id, r))) out.expired++;
          continue;
        }
        const a = await d.store.accountById(r.account_id);
        const oldEmail = a && a.email_hmac === r.old_email_hmac ? plain(a) : null;
        const newEmail = decryptField(d.keys.key, r.new_email_enc, emailAad(r.new_email_hmac));
        const res = newEmail ? await d.store.apply(r.id, at, entry(sys, "support_email_apply", r.account_id, r)) : "changed";
        if (res === "gone") continue;
        if (res !== "ok" || !newEmail) {
          if (await d.store.close(r.id, { at, reason: res === "taken" ? "taken" : "changed" }, entry(sys, "support_email_close", r.account_id, r))) out.stopped++;
          continue;
        }
        out.applied++;
        const masked = maskEmail(newEmail);
        const url = `${d.origin ?? ""}/login`;
        // Почта уже сменилась: сбой письма этого не отменяет
        if (oldEmail && r.old_notice === "sent") await send(r.account_id, "support_email_done", oldEmail, { side: "old", masked, url }).catch(() => undefined);
        await send(r.account_id, "support_email_done", newEmail, { side: "new", masked, url }).catch(() => undefined);
      }
      return out;
    },
  };
}
