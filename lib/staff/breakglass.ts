// А5-1 (флаг staff_v1; ADR 0003 §5; решения Данила ADR 3A 10.12): break-glass — доступ сотрудника к содержимому одной семьи.
// Порядок шагов без next/* и базы — зависимости передаются (тесты — breakglass.test.ts):
//   1) запрос: суперадмин (staff), семья (uuid, не демо), причина-код, номер обращения без ПД → строка break_glass_grants,
//      grant_request в access_log (видна семье в кабинете), тревога в бот (обезличенно);
//   2) подтверждение: другой суперадмин — сразу; суперадмин один — сам, не раньше чем через 10 мин после запроса (тревога о
//      запросе уже ушла — у команды есть время вмешаться). Сначала grant_open в access_log, потом открытие: не записалось —
//      не открываем. Доступ — 60 мин;
//   3) закрытие: вручную (grant_close), отклонение / отмена запроса (grant_cancel), по сроку (grant_close, причина expired —
//      строку дописывает уборка sweepExpired при следующем заходе на странице «Открыть данные семьи»).
// Права «кто может» решает lib/authz (open_grant / approve_grant) в вызывающем; здесь — правила самого break-glass.
import { isReasonCode, REASON_RU, TICKET_RE, type ReasonCode } from "@/lib/privacy/config";
import { anonLabel } from "@/lib/privacy/label";
import { isFamilyId } from "@/lib/privacy/reveal";
import { grantState, type GrantRow, type StaffRow, type StaffStore } from "./types";

/** Сколько длится доступ после подтверждения. */
export const GRANT_MINUTES = 60;
/** Если суперадмин один: через сколько минут после запроса он может подтвердить его сам. */
export const SOLO_DELAY_MINUTES = 10;
/** Запрос без подтверждения дольше суток — устарел, нужен новый. */
export const REQUEST_TTL_HOURS = 24;
/** Что открывает грант — строка resource в access_log (без содержимого). */
export const GRANT_RESOURCE = "break-glass: имя семьи и рассказчика, ссылки, тексты глав, сказки, словарь";

export type AccessEntry = {
  actor_kind: "superadmin";
  /** id сотрудника (staff.id), не имя и не почта. */
  actor_id: string;
  family_id: string;
  action: "grant_request" | "grant_open" | "grant_close" | "grant_cancel";
  resource: string;
  reason_code: string | null;
  ticket: string | null;
  ip_hash: string | null;
};

export type AlertResult = { sent: boolean; reason?: string };

export interface BreakGlassDeps {
  store: StaffStore;
  /** Семья есть? Демо раскрывать не нужно — его данные и так видны. */
  family(id: string): Promise<{ isDemo: boolean } | null>;
  log(entry: AccessEntry): Promise<void>;
  alert(text: string): Promise<AlertResult>;
  now?: () => Date;
  salt?: string;
  /** «прод» / «staging» / «локально» — в тексте тревоги. */
  envLabel?: string;
}

export type BreakGlassError =
  | "not_staff"
  | "bad_family"
  | "bad_reason"
  | "bad_ticket"
  | "not_found"
  | "demo"
  | "log_failed"
  | "no_grant"
  | "not_pending"
  | "stale"
  | "need_other"
  | "too_early"
  | "not_yours";

export type Outcome<T> = { ok: true; value: T; alert?: AlertResult } | { ok: false; error: BreakGlassError; message: string };

const MESSAGES: Record<BreakGlassError, string> = {
  not_staff: "Break-glass — только для суперадмина, вошедшего кодом на почту.",
  bad_family: "Неизвестная семья: нужен полный id семьи.",
  bad_reason: "Выберите причину — без неё доступ к семье не запрашивается.",
  bad_ticket: "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков), без имён и контактов.",
  not_found: "Семья не найдена.",
  demo: "Это демо — его данные и так видны.",
  log_failed: "Не удалось записать в журнал доступа — доступ не изменился. Попробуйте ещё раз.",
  no_grant: "Запрос не найден.",
  not_pending: "Запрос уже подтверждён или закрыт.",
  stale: `Запрос старше ${REQUEST_TTL_HOURS} ч — создайте новый.`,
  need_other: "Свой запрос подтверждает другой суперадмин.",
  too_early: `Суперадмин один: свой запрос можно подтвердить не раньше чем через ${SOLO_DELAY_MINUTES} мин после него.`,
  not_yours: "Отменить запрос может тот, кто его создал, или другой суперадмин.",
};

const fail = <T>(error: BreakGlassError, message = MESSAGES[error]): Outcome<T> => ({ ok: false, error, message });

/** «14:05 (Алматы)» — время в тревоге и на экране. */
export function clock(iso: string): string {
  return `${new Date(iso).toLocaleTimeString("ru-RU", { timeZone: "Asia/Almaty", hour: "2-digit", minute: "2-digit" })} (Алматы)`;
}

/** Самое раннее время, когда автор может подтвердить свой запрос сам (если суперадмин один). */
export function selfApproveAt(g: Pick<GrantRow, "requested_at" | "not_before">): string {
  const min = Date.parse(g.requested_at) + SOLO_DELAY_MINUTES * 60_000;
  return new Date(Math.max(min, Date.parse(g.not_before))).toISOString();
}

/** Тексты тревог — без имени, токена, полного id семьи и текста причины: псевдоним, коды, время. */
export const alertText = {
  request(a: { label: string; reason: ReasonCode; ticket: string | null; env: string; solo: boolean; selfAt: string }): string {
    const ticket = a.ticket ? ` · обращение ${a.ticket}` : "";
    const next = a.solo
      ? `суперадмин один — подтвердит сам не раньше ${clock(a.selfAt)}; если это не вы — закройте запрос на странице «Открыть данные семьи»`
      : "ждёт подтверждения другим суперадмином";
    return `🚨 Break-glass (${a.env}): запрошен доступ к семье ${a.label} · причина: ${REASON_RU[a.reason]}${ticket} · ${next}`;
  },
  open(a: { label: string; reason: string; ticket: string | null; env: string; until: string; self: boolean }): string {
    const ticket = a.ticket ? ` · обращение ${a.ticket}` : "";
    const who = a.self ? "подтвердил сам (суперадмин один)" : "подтвердил другой суперадмин";
    const reason = REASON_RU[a.reason as ReasonCode] ?? a.reason;
    return `🔐 Break-glass (${a.env}): открыт доступ к семье ${a.label} · причина: ${reason}${ticket} · ${who} · до ${clock(a.until)} · запись в журнале семьи`;
  },
};

export function createBreakGlass(d: BreakGlassDeps) {
  const now = () => d.now?.() ?? new Date();
  const env = d.envLabel ?? "локально";
  const label = (familyId: string) => anonLabel(familyId, d.salt);

  async function superadmin(staffId: string): Promise<StaffRow | null> {
    const s = await d.store.staffById(staffId);
    return s && s.active && s.role === "superadmin" ? s : null;
  }

  async function safeAlert(text: string): Promise<AlertResult> {
    try {
      return await d.alert(text);
    } catch {
      return { sent: false, reason: "бот не ответил" };
    }
  }

  async function writeLog(e: AccessEntry): Promise<boolean> {
    try {
      await d.log(e);
      return true;
    } catch {
      return false;
    }
  }

  /** Строка журнала, потом закрытие: не записалось — доступ остаётся как был. */
  async function closeOne(g: GrantRow, by: string, t: Date, ip: string | null): Promise<Outcome<GrantRow>> {
    const pending = grantState(g, t) === "pending";
    const reason = pending ? (g.requested_by === by ? "cancelled" : "rejected") : "manual";
    const logged = await writeLog({
      actor_kind: "superadmin",
      actor_id: by,
      family_id: g.family_id,
      action: pending ? "grant_cancel" : "grant_close",
      resource: GRANT_RESOURCE,
      reason_code: g.reason_code,
      ticket: g.ticket,
      ip_hash: ip,
    });
    if (!logged) return fail("log_failed");
    if (!(await d.store.closeGrant(g.id, { by, at: t.toISOString(), reason }))) return fail("not_pending");
    return { ok: true, value: { ...g, closed_at: t.toISOString(), closed_by: by, close_reason: reason } };
  }

  return {
    /** 1) Запрос доступа. Тот же сотрудник и та же семья с открытым запросом — тот же запрос, второй не создаём. */
    async request(i: { staffId: string; familyId: unknown; reason: unknown; ticket: unknown; ipHash: string | null }): Promise<Outcome<GrantRow>> {
      const me = await superadmin(i.staffId);
      if (!me) return fail("not_staff");
      if (!isFamilyId(i.familyId)) return fail("bad_family");
      const familyId = i.familyId.toLowerCase();
      if (!isReasonCode(i.reason)) return fail("bad_reason");
      const rawTicket = typeof i.ticket === "string" ? i.ticket.trim() : "";
      if (rawTicket && !TICKET_RE.test(rawTicket)) return fail("bad_ticket");
      const fam = await d.family(familyId);
      if (!fam) return fail("not_found");
      if (fam.isDemo) return fail("demo");

      const t = now();
      const open = (await d.store.listGrants(200)).find(
        (g) => g.requested_by === me.id && g.family_id === familyId && grantState(g, t) !== "closed" && !isStale(g, t),
      );
      if (open) return { ok: true, value: open };

      const ticket = rawTicket || null;
      const solo = (await d.store.activeSuperadmins()) <= 1;
      const at = t.toISOString();
      const notBefore = new Date(t.getTime() + (solo ? SOLO_DELAY_MINUTES * 60_000 : 0)).toISOString();
      // журнал — до строки запроса: не записалось — запроса нет
      const logged = await writeLog({
        actor_kind: "superadmin",
        actor_id: me.id,
        family_id: familyId,
        action: "grant_request",
        resource: GRANT_RESOURCE,
        reason_code: i.reason,
        ticket,
        ip_hash: i.ipHash,
      });
      if (!logged) return fail("log_failed");
      const g = await d.store.insertGrant({ family_id: familyId, requested_by: me.id, reason_code: i.reason, ticket, requested_at: at, not_before: notBefore });
      const alert = await safeAlert(alertText.request({ label: label(familyId), reason: i.reason, ticket, env, solo, selfAt: selfApproveAt(g) }));
      return { ok: true, value: g, alert };
    },

    /** 2) Подтверждение: другой суперадмин — сразу; свой запрос — только если суперадмин один и прошло 10 мин. */
    async approve(i: { staffId: string; grantId: string; ipHash: string | null }): Promise<Outcome<GrantRow>> {
      const me = await superadmin(i.staffId);
      if (!me) return fail("not_staff");
      const g = await d.store.grantById(i.grantId);
      if (!g) return fail("no_grant");
      const t = now();
      if (grantState(g, t) !== "pending") return fail("not_pending");
      if (isStale(g, t)) return fail("stale");
      const own = g.requested_by === me.id;
      if (own) {
        if ((await d.store.activeSuperadmins()) > 1) return fail("need_other");
        const at = selfApproveAt(g);
        if (t.getTime() < Date.parse(at)) return fail("too_early", `${MESSAGES.too_early} Можно с ${clock(at)}.`);
      }
      const requester = await superadmin(g.requested_by);
      if (!requester) return fail("not_pending", "Автор запроса больше не суперадмин — запрос не открыть.");
      const openedAt = t.toISOString();
      const expiresAt = new Date(t.getTime() + GRANT_MINUTES * 60_000).toISOString();
      // журнал — ДО открытия (как key_open, ADR 0003 §4): не записалось — доступа нет
      const logged = await writeLog({
        actor_kind: "superadmin",
        actor_id: me.id,
        family_id: g.family_id,
        action: "grant_open",
        resource: GRANT_RESOURCE,
        reason_code: g.reason_code,
        ticket: g.ticket,
        ip_hash: i.ipHash,
      });
      if (!logged) return fail("log_failed");
      if (!(await d.store.openGrant(g.id, { approvedBy: me.id, selfApproved: own, at: openedAt, expiresAt }))) {
        // А5-2 (#1120): проиграл гонку — запрос уже открыт другим подтверждением (открывается один раз). Строка grant_open выше
        // осталась в журнале (журнал только дополняется) — гасим её строкой «отменено», чтобы семья не прочла два открытия подряд.
        await writeLog({
          actor_kind: "superadmin",
          actor_id: me.id,
          family_id: g.family_id,
          action: "grant_cancel",
          resource: GRANT_RESOURCE,
          reason_code: g.reason_code,
          ticket: g.ticket,
          ip_hash: i.ipHash,
        });
        return fail("not_pending");
      }
      const alert = await safeAlert(alertText.open({ label: label(g.family_id), reason: g.reason_code, ticket: g.ticket, env, until: expiresAt, self: own }));
      return { ok: true, value: { ...g, approved_by: me.id, self_approved: own, opened_at: openedAt, expires_at: expiresAt }, alert };
    },

    /**
     * 3) Закрыть: открытый доступ — любой суперадмин (grant_close); запрос до подтверждения — автор отменяет (cancelled),
     * другой суперадмин отклоняет (rejected), оба — grant_cancel в журнале.
     */
    async close(i: { staffId: string; grantId: string; ipHash: string | null }): Promise<Outcome<GrantRow>> {
      const me = await superadmin(i.staffId);
      if (!me) return fail("not_staff");
      const g = await d.store.grantById(i.grantId);
      if (!g) return fail("no_grant");
      const t = now();
      if (grantState(g, t) === "closed") return fail("not_pending");
      return closeOne(g, me.id, t, i.ipHash);
    },

    /**
     * «Скрыть сейчас» в «Семьях» (#1945): закрыть все открытые доступы этого сотрудника. Запросы, которые ещё ждут подтверждения, и чужие
     * доступы остаются. failed — сколько закрыть не вышло: они открыты до своего срока, об этом говорим.
     */
    async closeMine(i: { staffId: string; ipHash: string | null }): Promise<{ closed: number; failed: number }> {
      const t = now();
      const mine = (await d.store.listGrants(200)).filter((g) => g.requested_by === i.staffId && grantState(g, t) === "open");
      let closed = 0;
      for (const g of mine) if ((await closeOne(g, i.staffId, t, i.ipHash)).ok) closed++;
      // проигравший гонку с «Закрыть сейчас» не ошибка: важно, что открыто сейчас
      const failed = closed === mine.length ? 0 : (await d.store.openFamiliesFor(i.staffId, t.toISOString())).length;
      return { closed, failed };
    },

    /** Уборка: открытым грантам с вышедшим сроком — строка закрытия (expired) и grant_close в журнале семьи. */
    async sweepExpired(limit = 50): Promise<number> {
      const t = now().toISOString();
      let n = 0;
      for (const g of await d.store.expiredUnclosed(t, limit)) {
        const logged = await writeLog({
          actor_kind: "superadmin",
          actor_id: g.requested_by,
          family_id: g.family_id,
          action: "grant_close",
          resource: GRANT_RESOURCE,
          reason_code: g.reason_code,
          ticket: g.ticket,
          ip_hash: null,
        });
        if (logged && (await d.store.closeGrant(g.id, { by: null, at: g.expires_at ?? t, reason: "expired" }))) n++;
      }
      return n;
    },

    /** Семьи, открытые сотруднику сейчас — superadmin.grants для lib/authz. */
    async grantsFor(staffId: string): Promise<string[]> {
      return d.store.openFamiliesFor(staffId, now().toISOString());
    },
  };
}

export type BreakGlass = ReturnType<typeof createBreakGlass>;

function isStale(g: Pick<GrantRow, "requested_at" | "opened_at">, now: Date): boolean {
  return !g.opened_at && now.getTime() - Date.parse(g.requested_at) > REQUEST_TTL_HOURS * 3_600_000;
}
